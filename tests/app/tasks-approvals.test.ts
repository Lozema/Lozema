import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';
import { addTask, dialog, errorsOf, userId, wide } from './tasks.ts';

/* TM-14: approvals and stand-ins. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

test('an approval is asked for on the task and decided on the page of approvals', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const errors = errorsOf(page);
  const title = `Pay the supplier ${crypto.randomUUID().slice(0, 6)}`;
  const id = await addTask(page, { Title: title, Visibility: 'company' });
  await page.goto(`/tasks/${id}#approvals`);
  await page.getByText('No approval requests').waitFor();
  await page.getByRole('button', { name: 'Ask for approval' }).click();
  await dialog(page).getByRole('button', { name: 'Send request' }).click();
  await dialog(page).getByText('Choose at least one person.').waitFor();
  await dialog(page).getByLabel('Who approves').click();
  const name = sql<string>(`SELECT to_json("DisplayName") FROM "Users" WHERE "Username" = 'app-ar'`);
  await page.getByRole('option', { name }).first().click();
  await page.keyboard.press('Escape');
  await dialog(page).getByLabel('What is to be approved').fill('The invoice of March');
  await dialog(page).getByRole('button', { name: 'Send request' }).click();
  await page.locator('[data-approval]').getByText('The invoice of March').waitFor();
  await check(page, errors);

  const other = await open(browser, 'app-ar', '/approvals');
  const otherErrors = errorsOf(other);
  const waiting = other.locator('[data-approval]', { hasText: title });
  await waiting.waitFor();
  await check(other, otherErrors);
  await waiting.getByRole('button').click();
  await dialog(other).getByRole('radio', { name: 'رفض' }).check();
  await dialog(other).getByRole('button', { name: 'حفظ القرار' }).click();
  await dialog(other).getByText('اكتب السبب.').waitFor();
  await dialog(other).getByLabel('السبب').fill('المبلغ غير صحيح');
  await dialog(other).getByRole('button', { name: 'حفظ القرار' }).click();
  await expect.poll(() => waiting.count()).toBe(0);
  await other.context().close();

  await wide(page);
  await page.reload();
  await page.locator('[data-approval]').getByText('المبلغ غير صحيح').waitFor();
  await page.context().close();
}, 120_000);

test('somebody else stands in for a person on some days', async () => {
  const page = await open(browser, 'app-en', '/approvals');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'Add a stand-in' }).click();
  await dialog(page).getByRole('button', { name: 'Add a stand-in' }).click();
  await dialog(page).getByText('Choose a person.').waitFor();
  await check(page, errors);
  const today = new Date().toISOString().slice(0, 10);
  await call(page, 'Approvals/Approval/AddStandIn', { StandInUserId: userId('app-ar'), FromDate: today, ToDate: today, TimeZone: 'UTC' });
  await wide(page);
  await page.goto('/approvals');
  await page.getByText(/ stands in for you$/).waitFor();
  await page.getByRole('button', { name: /^End the time of / }).click();
  await page.getByText('Nobody stands in for you.').waitFor();
  await page.context().close();
}, 120_000);
