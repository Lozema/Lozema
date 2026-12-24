import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';
import { addTask, dialog, errorsOf, wide } from './tasks.ts';

/* TM-15: the page of the rules. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

test('a rule is written, tried, saved, runs, and is stopped and deleted', async () => {
  const page = await open(browser, 'app-en', '/tasks/automation');
  const errors = errorsOf(page);
  const mark = crypto.randomUUID().slice(0, 6);
  const task = await addTask(page, { Title: `Tried ${mark}`, Priority: 'high' });
  await page.getByRole('button', { name: 'New rule' }).click();
  await dialog(page).getByLabel('Name of the rule').fill(`Rule ${mark}`);
  await dialog(page).getByLabel('When it runs').selectOption('created');
  await dialog(page).getByRole('button', { name: 'Add condition' }).click();
  await dialog(page).getByLabel('Values').click();
  await page.getByRole('option', { name: 'Urgent', exact: true }).click();
  await page.keyboard.press('Escape');
  await dialog(page).getByLabel('1. Action').selectOption('comment');
  await dialog(page).getByLabel('Text of the comment').fill('Look at {title} first');
  await dialog(page).getByLabel('Task', { exact: true }).fill(mark);
  await page.getByRole('option', { name: `Tried ${mark}` }).click().catch(async (error: Error) => {
    const seen = await page.evaluate(() => ({ focus: document.activeElement?.outerHTML.slice(0, 200), lists: [...document.querySelectorAll('.lz-pop-list')].map(list => list.textContent), dialogs: [...document.querySelectorAll('dialog[open] h2')].map(title => title.textContent) }));
    throw new Error(`The task was not offered. The page shows ${JSON.stringify(seen)}`, { cause: error });
  });
  await dialog(page).getByRole('button', { name: 'Try the rule' }).click();
  await dialog(page).getByText('The conditions do not hold for this task').waitFor();
  await check(page, errors);
  await wide(page);
  await dialog(page).getByRole('button', { name: 'Save', exact: true }).click();
  const row = page.locator('[data-rule]', { hasText: mark });
  await row.waitFor();
  expect(sql<number>(`SELECT count(*) FROM "TaskComments" WHERE "TaskId" = ${task}`)).toBe(0);

  const urgent = await addTask(page, { Title: `Urgent ${mark}`, Priority: 'urgent' });
  /* It runs by itself every minute. Here it is not waited for. */
  await expect.poll(async () => {
    await call(page, 'Jobs/Run', { Key: 'task-rules' }).catch(() => { /* It is running already. */ });
    return sql<number>(`SELECT count(*) FROM "TaskComments" WHERE "TaskId" = ${urgent}`);
  }, { timeout: 30_000 }).toBe(1);
  await page.reload();
  await check(page, errors);
  await wide(page);
  await row.getByRole('button', { name: /^More actions/ }).click();
  await page.getByRole('menuitem', { name: 'History' }).click();
  await dialog(page).getByRole('link', { name: `Urgent ${mark}` }).waitFor();
  await page.keyboard.press('Escape');

  await row.getByRole('button', { name: /^More actions/ }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await dialog(page).getByLabel('Name of the rule').fill(`Changed ${mark}`);
  /* The trial takes the rule as it stands in the editor, and now the task fits. */
  await dialog(page).getByRole('button', { name: 'Remove condition 1' }).click();
  await dialog(page).getByLabel('Task', { exact: true }).fill(mark);
  await page.getByRole('option', { name: `Tried ${mark}` }).click();
  await dialog(page).getByRole('button', { name: 'Try the rule' }).click();
  await dialog(page).getByText('The conditions hold for this task').waitFor();
  await dialog(page).getByRole('button', { name: 'Save', exact: true }).click();
  await row.getByText(`Changed ${mark}`, { exact: true }).waitFor();
  await row.getByRole('switch').click();
  await row.getByText('Off', { exact: true }).waitFor();
  await row.getByRole('button', { name: /^More actions/ }).click();
  await page.getByRole('menuitem', { name: 'Delete rule' }).click();
  await dialog(page).getByRole('button', { name: 'Delete rule' }).click();
  await expect.poll(() => row.count()).toBe(0);
  await page.context().close();
}, 180_000);
