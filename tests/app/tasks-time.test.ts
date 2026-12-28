import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';

/* TM-13: the timer and the hours, from the tab of a task to their approval. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const idOf = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
const timer = (page: Page, state: string) => page.locator(`[data-timer="${state}"]`);
const dialog = (page: Page) => page.locator('dialog[open]').last();

test('a timer goes on when the page is closed, and its hours are written down', async () => {
  const page = await open(browser, 'demo-editor', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await add(page, { Title: 'تصوير المنتجات', EstimatedMinutes: 120 });
  const other = await add(page, { Title: 'كتابة الوصف' });
  await page.goto(new URL(`/tasks/${id}#time`, page.url()).href);
  await timer(page, 'none').getByRole('button', { name: 'بدء المؤقت' }).click();
  await timer(page, 'running').waitFor();
  /* As if it had run for an hour and a half, with the browser closed. */
  sql(`WITH moved AS (UPDATE "TaskTimers" SET "RunningSince" = "RunningSince" - interval '90 minutes' WHERE "UserId" = ${idOf('demo-editor')} RETURNING 1) SELECT count(*) FROM moved`);
  await page.goto(new URL('/tasks/time', page.url()).href);
  await timer(page, 'running').getByRole('timer').filter({ hasText: /^1:30:\d\d$/ }).waitFor();
  await timer(page, 'running').getByRole('button', { name: 'إيقاف مؤقت' }).click();
  await timer(page, 'paused').getByRole('button', { name: 'استئناف' }).click();
  await timer(page, 'running').waitFor();

  /* A second one asks first. */
  await page.goto(new URL(`/tasks/${other}#time`, page.url()).href);
  await page.getByRole('button', { name: 'بدء المؤقت' }).click();
  await dialog(page).getByRole('button', { name: 'تسجيله وبدء الجديد' }).click();
  await timer(page, 'running').getByText('هذه المهمة').waitFor();
  await timer(page, 'running').getByRole('button', { name: 'إنهاء وتسجيل' }).click();
  await dialog(page).getByLabel('المدة').fill('خطأ');
  await dialog(page).getByRole('button', { name: 'تسجيل', exact: true }).click();
  await dialog(page).getByText('اكتب مدة من دقيقة واحدة إلى 24 ساعة').waitFor();
  await dialog(page).getByLabel('المدة').fill('٠:٤٥');
  await dialog(page).getByLabel('ما الذي أُنجز').fill('خمسة منتجات');
  await page.keyboard.press('Tab');
  await dialog(page).getByRole('button', { name: 'تسجيل', exact: true }).click();
  await page.locator('[data-entry]', { hasText: 'خمسة منتجات' }).getByText('0:45').waitFor();

  await page.goto(new URL(`/tasks/${id}#time`, page.url()).href);
  await page.locator('.time-sums', { hasText: '1:30' }).getByText('المتبقي من التقدير').waitFor();
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('a week is recorded, handed in, sent back, put right and approved', async () => {
  const page = await open(browser, 'demo-manager', '/tasks/time');
  const errors = errorsOf(page);
  const title = 'جرد المستودع';
  await add(page, { Title: title });
  expect(sql<number>(`SELECT count(*)::int FROM "TimeEntries" WHERE "UserId" = ${idOf('demo-manager')}`)).toBe(0);
  await page.locator('.lz-empty').getByRole('button', { name: 'تسجيل وقت' }).click();
  await dialog(page).getByRole('combobox', { name: 'المهمة' }).fill('جرد');
  await page.locator('[role="option"]', { hasText: title }).click();
  await dialog(page).getByLabel('المدة').fill('2.5');
  await dialog(page).getByLabel('قابل للفوترة').check();
  await dialog(page).getByRole('button', { name: 'تسجيل', exact: true }).click();
  const entry = page.locator('[data-entry]', { hasText: title });
  await entry.getByText('2:30').waitFor();
  expect(await page.locator('.time-sheet tbody tr').count()).toBe(1);
  await page.getByRole('button', { name: 'إرسال الأسبوع للاعتماد' }).click();
  await entry.getByText('بانتظار الاعتماد').waitFor();
  expect(await entry.locator('[aria-haspopup="menu"]').count()).toBe(0);
  await page.setViewportSize({ width: 1280, height: 900 });
  await check(page, errors);

  const boss = await open(browser, 'app-ar', '/tasks/time?tab=Review');
  const bossErrors = errorsOf(boss);
  await boss.locator(`[data-person="${idOf('demo-manager')}"] .time-person`).click();
  /* A private task has no name for the reviewer. */
  const seen = boss.locator('[data-entry]');
  await seen.getByText('مهمة لا يمكنك رؤيتها').first().waitFor();
  expect(await boss.content()).not.toContain(title);
  await boss.getByRole('button', { name: 'إعادة للتعديل' }).click();
  await dialog(boss).getByRole('button', { name: 'إعادة للتعديل' }).click();
  await dialog(boss).getByText('اكتب ما الذي يحتاج إلى تعديل.').waitFor();
  await dialog(boss).getByRole('textbox').fill('كان الجرد ساعتين فقط');
  await dialog(boss).getByRole('button', { name: 'إعادة للتعديل' }).click();
  await seen.getByText('مُعاد للتعديل').waitFor();
  await check(boss, bossErrors);

  await page.reload();
  await entry.getByText('كان الجرد ساعتين فقط').waitFor();
  await entry.locator('[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'تعديل الوقت' }).click();
  await dialog(page).getByLabel('المدة').fill('2:00');
  await dialog(page).getByRole('button', { name: 'تسجيل', exact: true }).click();
  await entry.getByText('2:00').waitFor();
  await page.getByRole('button', { name: 'إرسال الأسبوع للاعتماد' }).click();
  await entry.getByText('بانتظار الاعتماد').waitFor();

  await boss.reload();
  /* Exactly, because the person in the list is a button that says how much waits. */
  await boss.getByRole('button', { name: 'اعتماد 2:00', exact: true }).click();
  await seen.getByText('معتمد', { exact: true }).waitFor();
  await page.goto(new URL('/tasks/time?tab=Report', page.url()).href);
  await page.locator('.time-report tbody tr', { hasText: title }).waitFor();
  expect(await page.locator('.time-report tfoot td').allTextContents()).toEqual(['2:00', '2:00', '2:00', '—']);
  await check(page, errors);
  await page.context().close();
  await boss.context().close();
}, 90_000);
