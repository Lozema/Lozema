import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { open, sql } from './app.ts';
import { check } from './check.ts';
import { addTask, dialog, errorsOf, userId, wide } from './tasks.ts';

/* TM-09: comments on the page of a task. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const editor = (page: Page) => page.locator('.task-composer [contenteditable="true"]');
const sent = (page: Page) => page.locator('.lz-toast', { hasText: /أُضيف التعليق|Comment added/ }).first();

test('people talk about a task: naming somebody, an answer, a reaction, an edit and a removal', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await addTask(page, { Title: 'مهمة فيها نقاش', Visibility: 'company' });
  const other = await addTask(page, { Title: 'المهمة المشار إليها', Visibility: 'company' });
  await page.goto(`/tasks/${id}#comments`);
  await editor(page).click();
  await page.keyboard.type('راجع T-' + other + ' يا @Test');
  await page.getByRole('option', { name: 'Test Administrator' }).waitFor();
  await page.keyboard.press('Enter');
  await page.keyboard.type('من فضلك');

  expect(await editor(page).textContent()).toContain('@Test Administrator من فضلك');

  /* What is typed stays when the page is loaded again. The editor is loaded for it first, which takes a second in Safari's engine. */
  await page.reload();
  await editor(page).filter({ hasText: '@Test Administrator من فضلك' }).waitFor();
  await editor(page).click();
  await page.keyboard.press('Control+Enter');
  await sent(page).waitFor();
  const comment = page.locator('[data-comment]').first();
  await comment.locator(`a[href$="/tasks/${other}"]`, { hasText: `T-${other}` }).waitFor();
  expect(await editor(page).textContent()).toBe('');
  expect(sql<number[]>(`SELECT json_agg(m."UserId") FROM "TaskCommentMentions" m JOIN "TaskComments" c USING ("CommentId") WHERE c."TaskId" = ${id}`)).toEqual([userId('app-en')]);
  await check(page, errors);
  await wide(page);

  /* The other person sees it as new, answers and reacts. */
  const second = await open(browser, 'app-en', `/tasks/${id}#comments`);
  const secondErrors = errorsOf(second);
  const theirs = second.locator('[data-comment]').first();
  await theirs.getByText('New', { exact: true }).waitFor();
  await theirs.getByRole('button', { name: 'React', exact: true }).click();
  await second.getByRole('menuitemcheckbox', { name: 'Thanks' }).click();
  await theirs.locator('button[aria-pressed="true"]', { hasText: 'Thanks' }).waitFor();
  await theirs.getByRole('button', { name: 'Reply', exact: true }).click();
  await theirs.locator('.task-composer [contenteditable="true"]').click();
  await second.keyboard.type('Done today');
  await theirs.getByRole('button', { name: 'Send' }).click();
  await theirs.locator('[data-comment]', { hasText: 'Done today' }).waitFor();
  await check(second, secondErrors);
  await second.context().close();

  await page.reload();
  await page.locator('.task-answers [data-comment]', { hasText: 'Done today' }).waitFor();
  await comment.getByRole('button', { name: /^إجراءات أخرى لتعليق/ }).first().click();
  await page.getByRole('menuitem', { name: 'تعديل' }).click();
  const editing = comment.locator('.task-composer [contenteditable="true"]');
  await editing.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' وشكرًا');
  await comment.getByRole('button', { name: 'حفظ', exact: true }).click();
  await comment.getByRole('button', { name: 'معدّل' }).click();
  await page.locator('dialog[open] .host-history li').waitFor();
  expect(await dialog(page).textContent()).not.toContain('وشكرًا');
  await page.keyboard.press('Escape');

  await comment.getByRole('button', { name: /^إجراءات أخرى لتعليق/ }).first().click();
  await page.getByRole('menuitem', { name: 'حذف التعليق' }).click();
  await dialog(page).getByRole('button', { name: 'حذف التعليق' }).click();
  await comment.getByText('حُذف هذا التعليق.').waitFor();
  /* The answer stays. */
  await comment.locator('[data-comment]', { hasText: 'Done today' }).waitFor();
  await check(page, errors);
  await page.context().close();
}, 120_000);
