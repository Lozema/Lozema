import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { newPerson, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* The settings of the company for the tasks: work days, open subtasks, files and notices. The other tests run beside this one in the same company,
   so it changes only what none of them reads, and puts it back. */
let browser: Browser;
beforeAll(async () => { newPerson('own-company', 'هدى'); browser = await launch(); });
afterAll(async () => { await browser.close(); });

test('a holiday is added in the settings and removed again', async () => {
  const page = await open(browser, 'own-company', '/tasks/settings?part=days');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.getByRole('button', { name: 'Add holiday' }).click();
  const form = page.locator('dialog[open]');
  await form.locator('button[type=submit]').click();
  await form.locator('.lz-errors').waitFor();
  await form.getByLabel('Name in Arabic').fill('يوم بعيد');
  await form.getByLabel('Name in English').fill('Far day');
  await form.getByLabel('First day').first().fill('23/09/2039');
  await settled(page);
  await form.locator('button[type=submit]').click();
  await page.locator('.lz-savebar button').first().click();
  const stored = () => sql(`SELECT to_json(count(*)) FROM "Holidays" WHERE "EnglishName" = 'Far day'`);
  await expect.poll(stored).toBe(1);
  await page.reload();
  await page.getByText('Far day').first().waitFor();
  await check(page, errors);
  await sql(`WITH gone AS (DELETE FROM "Holidays" WHERE "EnglishName" = 'Far day' RETURNING 1) SELECT to_json(count(*)) FROM gone`);
  await page.context().close();
}, 90_000);

test('the rule about subtasks and the limits of the company have their place', async () => {
  const page = await open(browser, 'own-company', '/tasks/settings?part=subtasks');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await expect.poll(() => page.getByRole('radio').count()).toBe(3);
  await check(page, errors);
  await page.goto('/tasks/settings?part=company');
  const days = page.getByLabel('Tell the project manager when a task is late by (days)');
  const before = await days.inputValue();
  await days.fill('77');
  await page.locator('form button[type=submit]').click();
  const stored = () => sql(`SELECT to_json(count(*)) FROM "TaskNoticePolicies" WHERE "EscalateAfter" = 77`);
  await expect.poll(stored).toBe(1);
  await days.fill(before);
  await page.locator('form button[type=submit]').click();
  await expect.poll(stored).toBe(0);
  await check(page, errors);
  await page.context().close();
}, 90_000);
