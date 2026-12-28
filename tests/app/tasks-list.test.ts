import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-06: all tasks in one list. Each test has a project of its own, because the files share one database. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

/* On a window that was a phone the side menu comes in first, and its colors are measured only when it is there. */
const wide = async (page: Page) => { await page.setViewportSize({ width: 1280, height: 760 }); await settled(page); };
/** `check` leaves the page as narrow as a phone. */
const look = async (page: Page, errors: readonly string[]) => { await wide(page); await check(page, errors); await wide(page); };
const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const day = (from: number) => new Date(Date.now() + 3 * 3_600_000 + from * 86_400_000).toISOString().slice(0, 10);
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const project = async (page: Page, Code: string, Name: string): Promise<number> => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code, Name } })).ProjectId;
const status = (meaning: string) => sql<number>(`SELECT "StatusId" FROM "TaskStatuses" JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."IsDefault" AND "Category" = '${meaning}' LIMIT 1`);
const valueOf = <T,>(id: number, column: string) => sql<T>(`SELECT to_json("${column}") FROM "Tasks" WHERE "TaskId" = ${id}`);
const row = (page: Page, id: number) => page.locator('.slick-row', { has: page.locator(`a[href="?task=${id}"]`) });
const names = (page: Page) => page.locator('.slick-row .task-name a').allTextContents();
const me = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);

test('groups with their counts, folding, and one button that empties everything', async () => {
  const page = await open(browser, 'app-ar', '/tasks/all');
  const errors = errorsOf(page);
  const own = await project(page, 'LISTGROUP', 'مشروع المجموعات');
  for (const [Title, Priority] of [['أولى', 'high'], ['ثانية', 'high'], ['ثالثة', 'low']]) await add(page, { Title, Priority, ProjectId: own });
  await page.goto(`/tasks/all?project=${own}&group=priority`);
  const headings = page.locator('.task-heading');
  await expect.poll(() => headings.allTextContents()).toEqual(['عالية 2', 'منخفضة 1']);
  await headings.first().locator('.s-TreeToggle').click();
  await expect.poll(() => names(page)).toEqual(['ثالثة']);
  /* The count is that of the server and stays. */
  expect(await headings.allTextContents()).toEqual(['عالية 2', 'منخفضة 1']);
  await look(page, errors);
  await page.getByRole('button', { name: 'مسح التصفية' }).click();
  await expect.poll(() => new URL(page.url()).search).toBe('');
  await expect.poll(() => headings.count()).toBe(0);
  await page.context().close();
}, 90_000);

test('conditions in both languages, a wrong one is named, and the address holds search and order', async () => {
  const page = await open(browser, 'app-en', '/tasks/all');
  const own = await project(page, 'LISTSEARCH', 'Searched');
  const late = await add(page, { Title: 'Alpha late', DueDate: day(-2), Priority: 'high', ProjectId: own });
  await add(page, { Title: 'Beta', DueDate: day(3), Priority: 'high', ProjectId: own });
  await add(page, { Title: 'Gamma', Priority: 'low', ProjectId: own });
  await page.goto(`/tasks/all?project=${own}&q=${encodeURIComponent('priority:high due:overdue')}`);
  await expect.poll(() => names(page)).toEqual(['Alpha late']);
  await page.goto(`/tasks/all?project=${own}&q=${encodeURIComponent('أولوية:عالية')}&sort=${encodeURIComponent('Title desc')}`);
  await expect.poll(() => names(page)).toEqual(['Beta', 'Alpha late']);
  /* A second column with Shift, and both stay in the address. */
  await page.locator('.slick-header-column', { hasText: 'Due' }).click({ modifiers: ['Shift'] });
  await expect.poll(() => new URL(page.url()).searchParams.get('sort')).toMatch(/^Title desc,DueDate/i);
  await page.goto(`/tasks/all?project=${own}&q=${encodeURIComponent('colour:red')}`);
  await page.getByRole('alert').filter({ hasText: 'colour' }).waitFor();
  await page.goto(`/tasks/all?project=${own}&q=T-${late}`);
  await expect.poll(() => names(page)).toEqual(['Alpha late']);
  await page.goto(`/tasks/all?project=${own}&q=nothinglikethis`);
  await page.getByRole('button', { name: 'Clear search and filters' }).waitFor();
  await check(page, []);
  await page.context().close();
}, 90_000);

test('writing in the row, and a task that somebody else changed meanwhile', async () => {
  const page = await open(browser, 'app-en', '/tasks/all');
  const errors = errorsOf(page);
  const own = await project(page, 'LISTWRITE', 'Written');
  const id = await add(page, { Title: 'Before', ProjectId: own });
  await page.goto(`/tasks/all?project=${own}`);
  await row(page, id).waitFor();
  /* The editors come beside the list. */
  await expect.poll(async () => { await row(page, id).locator('.slick-cell').nth(4).dblclick(); return page.locator('.slick-cell.editable').count(); }, { timeout: 15_000 }).toBe(1);
  await page.keyboard.press('Escape');
  const cell = row(page, id).locator('.slick-cell').nth(2);
  await cell.click({ position: { x: 150, y: 8 } });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Control+a');
  await page.keyboard.type('Mine');
  await page.keyboard.press('Tab');
  await call(page, 'Tasks/Task/Update', { TaskId: id, Version: valueOf<number>(id, 'Version'), Entity: { Title: 'Theirs' } });
  await page.locator('.lz-savebar').getByRole('button', { name: 'Save' }).click();
  await page.locator('.lz-savebar').getByText('The value is now: Theirs').waitFor();
  expect(valueOf(id, 'Title')).toBe('Theirs');
  await page.locator('.lz-savebar').getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => valueOf(id, 'Title')).toBe('Mine');
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('many at once: what the server refuses is named and stays chosen', async () => {
  const page = await open(browser, 'app-en', '/tasks/all');
  const errors = errorsOf(page);
  const own = await project(page, 'LISTMANY', 'Many');
  const free = await add(page, { Title: 'Can finish', ProjectId: own });
  const held = await add(page, { Title: 'Has an open part', ProjectId: own });
  await call(page, 'Tasks/Board/SetLimit', { ProjectId: own, StatusId: status('done'), Most: 1, Refuses: true });
  await page.goto(`/tasks/all?project=${own}`);
  for (const id of [free, held]) await row(page, id).locator('.select-item').click();
  const bar = page.locator('.host-chosen');
  /* The cell around the box chooses as well. */
  for (const count of ['1', '2']) {
    await row(page, held).locator('.slick-cell').first().click({ position: { x: 3, y: 3 } });
    await bar.getByText(count, { exact: false }).first().waitFor();
  }
  await bar.getByRole('button', { name: 'Change status' }).click();
  await page.getByRole('menuitem', { name: 'Completed' }).click();
  const refused = page.getByRole('alert').filter({ hasText: 'limit is 1' });
  await refused.waitFor();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "Tasks" WHERE "ProjectId" = ${own} AND "State" = 'done'`)).toBe(1);
  await bar.getByText('1', { exact: false }).first().waitFor();
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('subtasks unfold with the keyboard, and the columns stay as they were arranged', async () => {
  const page = await open(browser, 'app-ar', '/tasks/all');
  const errors = errorsOf(page);
  const own = await project(page, 'LISTTREE', 'مشروع الشجرة');
  const parent = await add(page, { Title: 'أم', ProjectId: own });
  await add(page, { Title: 'ابنة', ParentId: parent });
  await page.goto(`/tasks/all?project=${own}`);
  await expect.poll(() => names(page)).toEqual(['أم']);
  await row(page, parent).locator('.slick-cell').nth(2).click({ position: { x: 5, y: 5 } });
  /* In Arabic the text goes to the left. */
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => names(page)).toEqual(['أم', 'ابنة']);
  await page.getByRole('button', { name: 'الأعمدة' }).click();
  await page.locator('[data-column="Priority"]').getByRole('checkbox').uncheck();
  await page.locator('[data-column="Title"] [aria-pressed]').first().click();
  await look(page, errors);
  const kept = page.waitForResponse('**/Settings/SavedView/SetLayout');
  await page.locator('[data-column="Tags"]').getByRole('checkbox').check();
  await kept;
  await page.reload();
  await row(page, parent).waitFor();
  const heads = await page.locator('.slick-header-column').allTextContents();
  expect(heads).toContain('الوسوم');
  expect(heads).not.toContain('الأولوية');
  await look(page, errors);
  await call(page, 'Settings/SavedView/SetLayout', { List: 'tasks' });
  await page.context().close();
}, 90_000);

test('the archive gives a task back, and asks before it deletes one', async () => {
  const page = await open(browser, 'app-en', '/tasks/archive');
  const errors = errorsOf(page);
  const own = await project(page, 'LISTARCH', 'Archived');
  const [back, gone] = [await add(page, { Title: 'Comes back', ProjectId: own }), await add(page, { Title: 'Goes away', ProjectId: own })];
  await call(page, 'Tasks/Task/Archive', { TaskIds: [back, gone] });
  await page.goto(`/tasks/archive?project=${own}`);
  await row(page, back).locator('.select-item').click();
  await page.getByRole('button', { name: 'Restore' }).click();
  await expect.poll(() => row(page, back).count()).toBe(0);
  expect(sql<boolean>(`SELECT to_json("ArchivedDate" IS NULL) FROM "Tasks" WHERE "TaskId" = ${back}`)).toBe(true);
  await row(page, gone).locator('.select-item').click();
  await page.locator('.host-chosen').getByRole('button', { name: 'Delete for good' }).click();
  await look(page, errors);
  await page.locator('dialog[open]').getByRole('button', { name: 'Keep' }).click();
  expect(sql<number>(`SELECT count(*) FROM "Tasks" WHERE "TaskId" = ${gone}`)).toBe(1);
  await page.locator('.host-chosen').getByRole('button', { name: 'Delete for good' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'Delete for good' }).click();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "Tasks" WHERE "TaskId" = ${gone}`)).toBe(0);
  await page.context().close();
}, 90_000);

test('on a phone each task is a card, and nothing runs over the edge', async () => {
  const page = await open(browser, 'app-ar', '/tasks/all', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
  const errors = errorsOf(page);
  const own = await project(page, 'LISTPHONE', 'مشروع الهاتف');
  await add(page, { Title: 'مهمة باسم طويل جدًا حتى نرى كيف يلتف النص داخل البطاقة على الهاتف', DueDate: day(1), AssigneeId: me('app-ar'), ProjectId: own });
  await page.goto(`/tasks/all?project=${own}`);
  await page.locator('.task-name').waitFor();
  await look(page, errors);
  await page.context().close();
}, 90_000);
