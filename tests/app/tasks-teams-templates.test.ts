import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-03.2 and TM-18.2: the pages of teams and templates. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const nameOf = (username: string) => sql<string>(`SELECT to_json("DisplayName") FROM "Users" WHERE "Username" = '${username}'`);

test('a team is added with its lead, and shows its open work by name', async () => {
  const page = await open(browser, 'app-ar', '/tasks/teams');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'فريق جديد' }).first().click();
  const panel = page.getByRole('dialog', { name: 'فريق جديد' });
  await panel.getByLabel('الاسم بالعربية').fill('فريق المتجر');
  await panel.getByLabel('الاسم بالإنجليزية').fill('Shop team');
  const person = nameOf('demo-editor');
  await panel.getByLabel('إضافة عضو').fill(person);
  await page.getByRole('option', { name: person }).first().click();
  await panel.getByLabel(`قائد: ${person}`).check();
  await panel.getByRole('button', { name: 'حفظ', exact: true }).click();
  await panel.waitFor({ state: 'detached' });
  const id = sql<number>(`SELECT "TeamId" FROM "Teams" WHERE "EnglishName" = 'Shop team'`);
  const editor = sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = 'demo-editor'`);
  await call(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: 'ترتيب الواجهة', TeamId: id, Visibility: 'team', AssigneeId: editor, DueDate: '2026-01-02' } });
  await page.locator(`[data-team="${id}"]`).getByRole('link').click();
  const open1 = page.getByRole('dialog', { name: 'فريق المتجر' });
  await open1.getByText('متأخرة: 1').waitFor();
  expect(new URL(page.url()).searchParams.get('team')).toBe(String(id));
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await open1.getByRole('button', { name: 'تعديل' }).click();
  await open1.getByLabel('مفعّل').uncheck();
  await open1.getByRole('button', { name: 'حفظ', exact: true }).click();
  await open1.waitFor({ state: 'detached' });
  await expect.poll(() => page.locator(`[data-team="${id}"]`).count()).toBe(0);
  await page.getByLabel('الحالة').selectOption('closed');
  await page.locator(`[data-team="${id}"]`).waitFor();
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('a template is written, used for a task, and deleted', async () => {
  const page = await open(browser, 'app-en', '/tasks/templates');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'New task template' }).first().click();
  const editor = page.getByRole('dialog', { name: 'New task template' });
  await editor.getByLabel('Template name').fill('Open a shop');
  await editor.getByLabel('Main task').fill('Shop opening');
  await editor.getByRole('button', { name: 'Add a subtask' }).click();
  /* A task without a title is not kept. */
  await editor.getByRole('button', { name: 'Save', exact: true }).click();
  await editor.getByRole('link', { name: 'Each task needs a title.' }).waitFor();
  await editor.getByLabel('Task 2').fill('Rent a place');
  await editor.getByLabel('Days until "Rent a place" is due').fill('3');
  await editor.getByLabel('Priority of "Rent a place"').selectOption('high');
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await editor.getByRole('button', { name: 'Save', exact: true }).click();
  await editor.waitFor({ state: 'detached' });
  const row = page.locator('[data-template]', { hasText: 'Open a shop' });
  await row.waitFor();
  await settled(page);
  await check(page, errors);

  await page.setViewportSize({ width: 1280, height: 760 });
  await row.getByRole('button', { name: 'Use "Open a shop"' }).click();
  const use = page.getByRole('dialog', { name: 'Use "Open a shop"' });
  await use.getByLabel('Title').fill('Shop in Riyadh');
  await use.getByLabel('First day').fill('01/03/2027');
  await Promise.all([page.waitForURL(/\/tasks\/\d+$/), use.getByRole('button', { name: 'Make the task' }).click()]);
  const id = Number(new URL(page.url()).pathname.split('/').at(-1));
  expect(sql(`SELECT json_agg(json_build_array("Title", "DueDate", "Priority") ORDER BY "TaskId") FROM "Tasks" WHERE "TaskId" = ${id} OR "ParentId" = ${id}`)).toEqual([['Shop in Riyadh', null, 'none'], ['Rent a place', '2027-03-04', 'high']]);

  await page.goto('/tasks/templates');
  await row.getByRole('button', { name: /Open a shop/ }).last().click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => row.count()).toBe(0);
  expect(errors).toEqual([]);
  await page.context().close();
}, 90_000);
