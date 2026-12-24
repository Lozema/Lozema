import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { newPerson, open } from './app.ts';
import { check } from './check.ts';
import { addTask, dialog, errorsOf, PNG, wide } from './tasks.ts';

/* TM-09: files of a task and of its comments. */
let browser: Browser;
/* It goes from tab to tab, which only one of the two layouts has. */
beforeAll(async () => { newPerson('own-files', 'Person With Files'); browser = await launch(); });
afterAll(async () => { await browser.close(); });

const editor = (page: Page) => page.locator('.task-composer [contenteditable="true"]');

test('files: sent, shown, attached to a comment, refused and removed', async () => {
  const page = await open(browser, 'own-files', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await addTask(page, { Title: 'A task with files' });
  await page.goto(`/tasks/${id}#files`);
  await page.getByText('No files').waitFor();
  await page.locator('input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG });
  const file = page.locator('[data-file]', { hasText: 'photo.png' });
  await file.waitFor();
  /* The server looks inside: a name alone is not enough. */
  await page.locator('input[type=file]').setInputFiles({ name: 'false.png', mimeType: 'image/png', buffer: Buffer.from('<script>alert(1)</script>') });
  await page.getByText(/^This kind of file is not allowed, or its content/).waitFor();
  expect(await page.locator('[data-file]').count()).toBe(1);
  await check(page, errors);
  await wide(page);

  await page.getByRole('tab', { name: 'Comments' }).click();
  await page.getByRole('button', { name: 'Attach files' }).click();
  await page.locator('.task-composer input[type=file]').setInputFiles({ name: 'attached.png', mimeType: 'image/png', buffer: PNG });
  await page.locator('.task-composer').getByText('attached.png').waitFor();
  await editor(page).click();
  await page.keyboard.type('See the picture');
  await page.locator('.task-composer').getByRole('button', { name: 'Send' }).click();
  await page.locator('[data-comment] [data-file]', { hasText: 'attached.png' }).waitFor();
  await check(page, errors);
  await wide(page);

  await page.reload();
  await page.getByRole('tab', { name: 'Files' }).click();
  await file.getByRole('button', { name: 'Remove photo.png' }).click();
  await dialog(page).getByRole('button', { name: 'Remove file' }).click();
  await expect.poll(() => file.count()).toBe(0);
  await page.getByRole('button', { name: 'Show removed files too' }).click();
  await file.getByText('Removed by Person With Files').waitFor();
  await page.context().close();
}, 120_000);
