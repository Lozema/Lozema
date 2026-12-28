import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';

/* TM-13.3: the planned work of a team, for the person who leads it. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const idOf = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
const day = (after: number) => new Date(Date.now() + after * 86_400_000).toISOString().slice(0, 10);
const add = (page: Page, Entity: object) => call(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity });

test('a lead sees too much work in words, opens the tasks behind it and changes the period', async () => {
  const [manager, editor] = [idOf('demo-manager'), idOf('demo-editor')];
  sql(`WITH team AS (INSERT INTO "Teams" ("CompanyId", "ArabicName", "InsertDate", "InsertUserId") SELECT min("CompanyId"), 'فريق المحتوى', now(), 0 FROM "Companies" RETURNING "TeamId"),
    members AS (INSERT INTO "TeamMembers" ("TeamId", "UserId", "IsLead") SELECT "TeamId", v.id, v.leads FROM team, (VALUES (${manager}, true), (${editor}, false)) v(id, leads) RETURNING 1) SELECT count(*) FROM members`);
  const page = await open(browser, 'demo-manager', '/tasks/workload');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await add(page, { Title: 'تصوير الموسم الجديد', Visibility: 'company', AssigneeId: editor, DueDate: day(1), EstimatedMinutes: 6000 });
  await add(page, { Title: 'مراجعة الأوصاف', Visibility: 'company', AssigneeId: editor });
  await page.reload();

  const row = page.locator(`[data-person="${editor}"]`);
  await row.getByText(/^زيادة /).first().waitFor();
  await row.getByText('بلا تقدير:').waitFor();
  await check(page, errors);
  const person = row.getByRole('button');
  await person.focus();
  await page.keyboard.press('Enter');
  expect(await person.getAttribute('aria-expanded')).toBe('true');
  await page.locator('.load-tasks').getByText('مراجعة الأوصاف').waitFor();
  await page.locator('.load-tasks').getByRole('link', { name: 'تصوير الموسم الجديد' }).waitFor();
  await check(page, errors);

  /* The address keeps the period and the open person. */
  await page.getByText('أيام الأسبوع', { exact: true }).click();
  await expect.poll(() => page.locator('.load thead tr:first-child th').count()).toBe(8);
  await page.reload();
  await page.locator('.load-tasks').getByText('مراجعة الأوصاف').waitFor();
  await page.getByRole('button', { name: 'الفترة التالية' }).click();
  await page.getByRole('button', { name: 'الفترة الحالية' }).click();
  await page.getByRole('button', { name: 'الفترة الحالية' }).waitFor({ state: 'detached' });

  /* No sideways scrolling on a phone: each week is a line with its dates. */
  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  await page.locator('.load-label:visible').first().waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('without the right there is no page and no line in the menu, and a failure can be tried again', async () => {
  const other = await open(browser, 'demo-editor', '/tasks');
  expect(await other.locator('a[href$="/tasks/workload"]').count()).toBe(0);
  expect((await other.goto(new URL('/tasks/workload', other.url()).href))!.status()).toBe(403);
  await other.context().close();

  const page = await open(browser, 'demo-manager', '/tasks');
  await page.route('**/Tasks/Workload/List', route => route.abort());
  await page.goto(new URL('/tasks/workload', page.url()).href);
  const again = page.getByRole('button', { name: 'إعادة المحاولة' });
  await again.waitFor();
  await page.unroute('**/Tasks/Workload/List');
  await again.click();
  await page.locator('.load, .lz-empty').first().waitFor();
  await page.context().close();
}, 60_000);
