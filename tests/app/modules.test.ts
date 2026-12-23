import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, expect, inject, test } from 'vitest';
import { check } from './check.ts';
import { open, sql } from './app.ts';

/* A module from its package to its removal, as an administrator does it, with the published application. One after the other: a module is there for everybody. */
let browser: Browser;
beforeAll(async () => { browser = await chromium.launch({ args: ['--font-render-hinting=none'] }); });
afterAll(async () => { await browser?.close(); });

const listen = (page: Awaited<ReturnType<typeof open>>) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/Content Security Policy/.test(message.text())) errors.push(message.text()); });
  return errors;
};

test('a package is refused, installed, used in both languages, and removed', async () => {
  const page = await open(browser, 'app-ar', '/modules');
  const errors = listen(page);
  await page.getByText('لا توجد وحدات مثبتة').waitFor();
  await page.setInputFiles('input[type=file]', inject('app').modules.stranger);
  await page.getByText(/الموقّع غير مسجل في إعدادات هذا الخادم/).first().waitFor();
  await page.reload();
  await page.getByText('لا توجد وحدات مثبتة').waitFor();
  await page.setInputFiles('input[type=file]', inject('app').modules.trusted);
  const card = page.getByRole('region', { name: 'الإعلانات', exact: true });
  await card.getByText('كتابة الإعلانات وحذفها').waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });

  await card.getByRole('button', { name: 'تثبيت' }).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByText('كتابة الإعلانات وحذفها').waitFor();
  await dialog.getByRole('button', { name: 'تثبيت' }).click();
  await card.getByRole('button', { name: 'تشغيل' }).click();
  await card.getByRole('link', { name: 'فتح' }).click();
  await page.getByRole('heading', { level: 1, name: 'الإعلانات' }).waitFor();
  const menu = page.getByRole('navigation', { name: 'القائمة الرئيسية' });
  expect(await menu.getByRole('link', { name: 'الإعلانات' }).getAttribute('aria-current')).toBe('page');
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });

  await page.getByRole('link', { name: 'إعلان جديد' }).click();
  await page.getByLabel('النص').fill('الدوام حتى الثالثة.');
  await page.getByText('بقي 1981 حرفًا').waitFor();
  /* The browser would stop an empty title itself. This one is stopped by the module. */
  await page.getByLabel('العنوان').fill('   ');
  await page.getByRole('button', { name: 'حفظ' }).click();
  await page.getByText('اكتب عنوانًا من 1 إلى 120 حرفًا.').waitFor();
  expect(await page.getByLabel('العنوان').getAttribute('aria-invalid')).toBe('true');
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.getByLabel('العنوان').fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'حفظ' }).click();
  await page.getByRole('heading', { name: '<img src=x onerror=alert(1)>' }).waitFor();

  /* A newer version: what changed, the update, the refusal to lose anything, and the way back. */
  await page.goto('/modules');
  await page.setInputFiles('input[type=file]', inject('app').modules.newer);
  await card.getByText('لون لكل إعلان').waitFor();
  await expect.poll(() => card.getByText('الإصدار الأول').count()).toBe(0);
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await card.getByRole('button', { name: 'تحديث إلى 1.1.0' }).click();
  await dialog.getByRole('button', { name: 'تحديث إلى 1.1.0' }).click();
  await dialog.waitFor({ state: 'detached' });
  await card.getByRole('button', { name: 'العودة إلى 1.0.0' }).waitFor();
  expect(sql<string>(`SELECT to_json(string_agg(color, '')) FROM mod_example_announcements.announcements`)).toBe('red');
  sql(`WITH changed AS (UPDATE mod_example_announcements.announcements SET color = 'blue' RETURNING 1) SELECT count(*) FROM changed`);
  await card.getByRole('button', { name: 'العودة إلى 1.0.0' }).click();
  await dialog.getByRole('button', { name: 'العودة إلى 1.0.0' }).click();
  await dialog.getByText(/تُفقد بيانات.*announcements\.color/).waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await dialog.getByRole('button', { name: 'إلغاء' }).click();
  sql(`WITH changed AS (UPDATE mod_example_announcements.announcements SET color = 'red' RETURNING 1) SELECT count(*) FROM changed`);
  await card.getByRole('button', { name: 'العودة إلى 1.0.0' }).click();
  await dialog.getByRole('button', { name: 'العودة إلى 1.0.0' }).click();
  await card.getByRole('button', { name: 'تحديث إلى 1.1.0' }).waitFor();
  const history = page.getByRole('table', { name: 'سجل الإصدارات' });
  expect(await history.getByRole('row').count()).toBe(5);
  expect(await history.getByText('فشل ولم يتغير شيء').count()).toBe(1);

  await page.goto('/dashboard');
  await page.getByRole('heading', { name: 'آخر الإعلانات' }).waitFor();
  await check(page, errors);
  await page.context().close();

  const english = await open(browser, 'app-en', '/m/example.announcements');
  const heard = listen(english);
  await english.getByRole('heading', { level: 1, name: 'Announcements' }).waitFor();
  await english.getByRole('link', { name: 'Edit announcement' }).click();
  await english.getByRole('button', { name: 'Delete' }).click();
  expect(sql<number>('SELECT count(*) FROM mod_example_announcements.announcements')).toBe(1);
  await english.getByRole('button', { name: 'Press again to delete' }).click();
  await english.getByText('There are no announcements.').waitFor();
  await check(english, heard);
  await english.setViewportSize({ width: 1280, height: 760 });

  /* Who has no right of the module does not see it. */
  const viewer = await open(browser, 'demo-viewer', '/');
  expect(await viewer.getByRole('link', { name: 'الإعلانات' }).count()).toBe(0);
  expect((await viewer.goto('/m/example.announcements'))?.status()).toBe(403);
  await viewer.context().close();

  await english.goto('/modules');
  const own = english.getByRole('region', { name: 'Announcements', exact: true });
  await own.getByRole('button', { name: 'Turn off' }).click();
  await own.getByRole('button', { name: 'Remove' }).click();
  await english.getByRole('alertdialog').getByLabel('Delete its data too').check();
  await english.getByRole('alertdialog').getByRole('button', { name: 'Remove and delete data' }).click();
  await english.getByText('No modules are installed').waitFor();
  expect(sql<boolean>(`SELECT to_json(to_regnamespace('mod_example_announcements') IS NULL)`)).toBe(true);
  expect(heard).toEqual([]);
  await english.context().close();
}, 90_000);
