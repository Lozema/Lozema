import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { open, sql } from './app.ts';
import { check } from './check.ts';
import { addTask, errorsOf, userId, wide } from './tasks.ts';

/* TM-10: own reminders, and when notices come. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

test('reminders of a person on a task, and when notices come', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await addTask(page, { Title: 'مهمة لها تذكير' });
  await page.goto(`/tasks/${id}#reminders`);
  await page.getByText('لا توجد تذكيرات').waitFor();
  await page.getByRole('button', { name: 'يوم', exact: true }).click();
  await page.locator('[data-reminder]').waitFor();
  await page.getByLabel('متى', { exact: true }).selectOption({ label: 'قبل الموعد' });
  await page.getByRole('button', { name: 'إضافة تذكير' }).click();
  await expect.poll(() => page.locator('[data-reminder]').count()).toBe(2);
  await check(page, errors);
  await wide(page);
  await page.locator('[data-reminder]').first().getByRole('button').click();
  await expect.poll(() => page.locator('[data-reminder]').count()).toBe(1);

  await page.goto('/account/notices/tasks');
  await page.getByText('أوقف الإشعارات في ساعات محددة').click();
  await page.getByRole('button', { name: 'حفظ' }).click();
  await page.locator('.lz-toast', { hasText: 'حُفظت الإعدادات' }).first().waitFor();
  expect(sql<string>(`SELECT to_json(s."QuietFrom") FROM "TaskNoticeSettings" s WHERE s."UserId" = ${userId('app-ar')}`)).toBe('21:00');
  await check(page, errors);
  await wide(page);
  await page.getByText('أوقف الإشعارات في ساعات محددة').click();
  await page.getByRole('button', { name: 'حفظ' }).click();
  await expect.poll(() => sql<boolean>(`SELECT to_json(s."QuietFrom" IS NULL) FROM "TaskNoticeSettings" s WHERE s."UserId" = ${userId('app-ar')}`)).toBe(true);
  await page.context().close();
}, 120_000);
