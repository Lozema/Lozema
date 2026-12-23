import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { LANGUAGES, open, sql } from './app.ts';
import { check } from './check.ts';

/* IM-03.3 on the page of the people: roles are chosen from a list that is searched, a new password shows which rules it meets, and each row has its actions. */
const WORDS = {
  ar: { add: 'إضافة مستخدم', roles: 'الأدوار', name: 'سلوى التجربة', actions: 'إجراءات سلوى التجربة', met: 'تحقق 5 من 5 شروط', save: 'حفظ', active: 'نشط', off: 'تعطيل الحساب', on: 'تفعيل الحساب', edit: 'تعديل الحساب', activity: 'الدخول والجلسات والتغييرات', copyName: 'نسخ اسم المستخدم' },
  en: { add: 'Add user', roles: 'Roles', name: 'Trial Person', actions: 'Actions for Trial Person', met: '5 of 5 rules met', save: 'Save', active: 'Active', off: 'Turn off account', on: 'Turn on account', edit: 'Edit account', activity: 'Sign-ins, sessions and changes', copyName: 'Copy Username' },
};
let browser: Browser;
beforeAll(async () => { browser = await chromium.launch({ args: ['--font-render-hinting=none'] }); });
afterAll(async () => { await browser?.close(); });

describe.each(LANGUAGES)('%s', lang => {
  const w = WORDS[lang];
  test('a person is added with two roles, then turned off and on from the row', async () => {
    const username = `trial-${lang}`;
    const page = await open(browser, `app-${lang}`, '/people');
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.getByRole('button', { name: w.add }).click();
    const panel = page.getByRole('dialog');
    await panel.locator('#person-DisplayName').fill(w.name);
    await panel.locator('#person-Username').fill(username);
    await panel.locator('#person-Password').fill('short');
    expect(await panel.getByText(w.met).count()).toBe(0);
    await panel.locator('#person-Password').fill('A-Trial-Pass-4821');
    await panel.locator('.lz-rules p', { hasText: w.met }).waitFor();
    const chosen = sql<string[]>(`SELECT json_agg("RoleName") FROM (SELECT "RoleName" FROM "Roles" WHERE "RoleKey" IN ('editor', 'viewer') ORDER BY "RoleKey") r`);
    const roles = panel.getByRole('combobox', { name: w.roles });
    for (const role of chosen) {
      await roles.fill(role);
      await page.locator('.lz-pop').getByRole('option', { name: role, exact: true }).click();
    }
    expect(await panel.locator('.lz-tag').allInnerTexts()).toEqual(chosen);
    await page.keyboard.press('Escape');
    await check(page, errors);
    await page.setViewportSize({ width: 1280, height: 760 });
    await panel.getByRole('button', { name: w.save, exact: true }).click();
    await panel.waitFor({ state: 'detached' });
    const id = sql<number>(`SELECT to_json("UserId") FROM "Users" WHERE "Username" = '${username}'`);
    expect(sql<number>(`SELECT to_json(count(*)) FROM "UserRoles" WHERE "UserId" = ${id}`)).toBe(2);

    await page.locator('#filters input').first().fill(username);
    /* An answer that comes later draws the rows again, which closes an open menu. */
    await Promise.all([page.waitForResponse(answer => answer.url().endsWith('/Administration/User/List') && answer.request().postData()!.includes(username)), page.keyboard.press('Enter')]);
    const row = page.locator('.slick-row', { hasText: username });
    const menu = row.getByRole('button', { name: w.actions });
    const isActive = () => sql<number>(`SELECT to_json("IsActive") FROM "Users" WHERE "UserId" = ${id}`);
    await menu.click();
    expect(await page.getByRole('menuitem', { name: w.activity }).getAttribute('href')).toBe(`/people/${id}/activity`);
    await page.getByRole('menuitem', { name: w.off }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: w.off }).click();
    await expect.poll(isActive).toBe(0);
    await page.getByRole('alertdialog').waitFor({ state: 'detached' });
    /* The rows were drawn again, and the menu of the new row knows the new state. */
    await expect.poll(async () => { await page.keyboard.press('Escape'); await menu.click(); return page.getByRole('menuitem', { name: w.on }).count(); }).toBe(1);
    await page.getByRole('menuitem', { name: w.on }).click();
    await expect.poll(isActive).toBe(1);
    await row.getByText(w.active, { exact: true }).waitFor();

    await menu.press('Enter');
    await page.getByRole('menuitem', { name: w.edit }).click();
    await panel.getByRole('button', { name: w.copyName }).waitFor();
    expect(errors).toEqual([]);
    await page.context().close();
  });

  test('the list shows together with the tools above it, or without them when they do not come', async () => {
    const page = await open(browser, `app-${lang}`, '/roles');
    let answer = () => {};
    const asked = new Promise<void>(resolve => { answer = resolve; });
    await page.route('**/Administration/Role/List', async route => { await asked; await route.continue(); });
    await page.goto('/people');
    const rows = page.locator('.slick-row');
    await rows.first().waitFor({ state: 'attached' });
    expect([await rows.first().isVisible(), await page.locator('#filters > *').count()]).toEqual([false, 0]);
    await rows.first().waitFor();
    expect(await page.locator('#filters > *').count()).toBe(0);
    answer();
    await page.getByRole('button', { name: w.add }).waitFor();
    await page.context().close();
  });

  test('nobody can turn off their own account there', async () => {
    const page = await open(browser, `app-${lang}`, '/people');
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const own = page.locator('.slick-row', { has: page.locator(`text="app-${lang}"`) });
    await own.getByRole('button', { name: /^(إجراءات|Actions for) / }).click();
    await page.getByRole('menuitem', { name: w.edit }).waitFor();
    expect(await page.getByRole('menuitem', { name: w.off }).count()).toBe(0);
    await page.keyboard.press('Escape');
    /* Last, because it changes the width of the window, which draws the rows again and closes a menu. */
    await check(page, errors);
    await page.context().close();
  });
});
