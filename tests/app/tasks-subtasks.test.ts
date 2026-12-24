import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';

/* TM-08 and the rule of TM-11.3, on the page of a task and in the panel. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
/* The layout of the full page is a choice of the person, and another file changes it for app-en meanwhile. The panel always has tabs. */
const inPanel = (page: Page, id: number, tab: string) => page.goto(`/tasks/mine?task=${id}&tab=${tab}`);
const titles = (page: Page) => page.locator('.task-branch .task-title').allTextContents();
const parentOf = (title: string) => sql<string | null>(`SELECT COALESCE(to_json((SELECT p."Title" FROM "Tasks" p WHERE p."TaskId" = t."ParentId")), 'null') FROM "Tasks" t WHERE t."Title" = '${title}'`);

test('subtasks are added, moved, hung elsewhere and completed, also with the keys', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await add(page, { Title: 'تجهيز المعرض' });
  await page.goto(`/tasks/${id}#subtasks`);
  await page.locator('.lz-empty', { hasText: 'لا مهام فرعية' }).waitFor();
  const line = page.getByLabel('مهمة فرعية جديدة', { exact: true });
  for (const title of ['حجز القاعة', 'دعوة العملاء', 'طباعة الكتيب']) {
    await line.fill(title);
    await line.press('Enter');
    await page.locator('.task-branch', { hasText: title }).waitFor();
  }
  expect(await titles(page)).toEqual(['حجز القاعة', 'دعوة العملاء', 'طباعة الكتيب']);

  /* Up, then under the one before it. In Arabic that is the arrow to the left. The focus goes along. */
  const print = page.locator('.task-branch', { hasText: 'طباعة الكتيب' }).locator('.task-title a');
  await print.focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect.poll(() => titles(page)).toEqual(['حجز القاعة', 'طباعة الكتيب', 'دعوة العملاء']);
  await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe('طباعة الكتيب');
  await page.keyboard.press('Alt+ArrowLeft');
  await expect.poll(() => parentOf('طباعة الكتيب')).toBe('حجز القاعة');
  const fold = page.getByRole('button', { name: 'إخفاء ما ضمن: حجز القاعة' });
  await fold.waitFor();
  await fold.click();
  await expect.poll(() => titles(page)).toEqual(['حجز القاعة', 'دعوة العملاء']);
  await page.getByRole('button', { name: 'إظهار ما ضمن: حجز القاعة' }).click();
  await expect.poll(() => page.locator('.task-branch').count()).toBe(3);
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });

  await page.getByRole('button', { name: 'إكمال: دعوة العملاء' }).click();
  await page.locator('.lz-progress', { hasText: 'المكتملة: 1 من 3' }).waitFor();
  /* The tab counts the first level, as the lists do. */
  await page.locator('.task-branch', { hasText: 'طباعة الكتيب' }).locator('.lz-menu-button, [aria-haspopup="menu"]').first().click();
  await page.getByRole('menuitem', { name: 'جعلها مهمة مستقلة' }).click();
  await expect.poll(() => parentOf('طباعة الكتيب')).toBeNull();
  await expect.poll(() => page.locator('.task-branch').count()).toBe(2);
  await page.context().close();
}, 90_000);

test('a tree of 1,000 tasks opens inside the budget', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const id = await add(page, { Title: 'A large plan' });
  /* A hundred steps with nine tasks under each. */
  sql(`WITH top AS (SELECT * FROM "Tasks" WHERE "TaskId" = ${id}),
    steps AS (INSERT INTO "Tasks" ("CompanyId", "Title", "Kind", "StatusId", "State", "Priority", "Visibility", "OwnerId", "ParentId", "Position", "InsertDate", "InsertUserId")
      SELECT "CompanyId", 'Step ' || n, "Kind", "StatusId", "State", "Priority", "Visibility", "OwnerId", "TaskId", n, "InsertDate", "InsertUserId" FROM top, generate_series(1, 100) n RETURNING *),
    small AS (INSERT INTO "Tasks" ("CompanyId", "Title", "Kind", "StatusId", "State", "Priority", "Visibility", "OwnerId", "ParentId", "Position", "InsertDate", "InsertUserId")
      SELECT "CompanyId", "Title" || '.' || n, "Kind", "StatusId", "State", "Priority", "Visibility", "OwnerId", "TaskId", n, "InsertDate", "InsertUserId" FROM steps, generate_series(1, 9) n RETURNING 1)
    SELECT count(*) FROM small`);
  await inPanel(page, id, 'overview');
  await page.locator('#task-Title').waitFor();
  const opened = await page.evaluate(async () => {
    const start = performance.now();
    [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find(tab => tab.textContent!.startsWith('Subtasks'))!.click();
    while (document.querySelectorAll('.task-branch').length < 100) await new Promise(resolve => { requestAnimationFrame(resolve); });
    return performance.now() - start;
  });
  expect(opened).toBeLessThan(1000);
  /* Everything open at once is long, so it comes in pieces. */
  await page.getByRole('button', { name: 'Show what is under: Step 1', exact: true }).click();
  await page.locator('.task-branch', { hasText: 'Step 1.9' }).waitFor();
  expect(await page.locator('.task-branch').count()).toBe(109);
  await page.context().close();
}, 90_000);

test('a checklist: items, required ones, a saved list and undo', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await add(page, { Title: 'Hand over the car' });
  await inPanel(page, id, 'checklists');
  await page.getByRole('button', { name: 'New checklist' }).click();
  await page.getByLabel('Checklist name').fill('Papers');
  await page.keyboard.press('Enter');
  const line = page.getByLabel('New item in “Papers”');
  for (const title of ['Contract', 'Keys']) { await line.fill(title); await line.press('Enter'); await page.locator('.task-check', { hasText: title }).waitFor(); }

  await page.locator('.task-check', { hasText: 'Contract' }).locator('[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const dialog = page.locator('dialog[open]').last();
  await dialog.getByLabel('Required before the task is completed').check();
  await dialog.getByRole('button', { name: 'Save' }).click();
  await page.locator('.task-check', { hasText: 'Required' }).waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });

  /* The server holds the task open, and says why. */
  await page.getByRole('tab', { name: 'Overview' }).click();
  const status = page.locator('#task-StatusId');
  const before = await status.inputValue();
  await status.selectOption({ label: 'Completed' });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.locator('.lz-errors', { hasText: 'required checklist items' }).waitFor();
  await status.selectOption(before);
  await page.getByRole('tab', { name: 'Checklists' }).click();
  await page.getByRole('checkbox', { name: 'Contract' }).check();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "TaskCheckItems" i JOIN "TaskChecklists" l USING ("ChecklistId") WHERE l."TaskId" = ${id} AND i."DoneDate" IS NOT NULL`)).toBe(1);

  await page.locator('.task-check', { hasText: 'Keys' }).locator('[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.locator('.lz-toast', { hasText: 'Item deleted: Keys' }).getByRole('button', { name: 'Undo' }).click();
  await page.locator('.task-check', { hasText: 'Keys' }).waitFor();

  await page.locator('.task-checklist > header [aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Save for other tasks' }).click();
  await page.locator('.lz-toast', { hasText: 'Saved checklist' }).waitFor();
  const other = await add(page, { Title: 'Another car' });
  await inPanel(page, other, 'checklists');
  await page.getByRole('button', { name: 'Saved checklists' }).click();
  await page.getByRole('button', { name: 'Add the checklist “Papers”' }).click();
  await expect.poll(() => page.locator('.task-check').count()).toBe(2);
  expect(await page.getByRole('checkbox', { name: 'Contract' }).isChecked()).toBe(false);
  await page.context().close();
}, 90_000);

test('a task waits for another one, and one that is hidden has no name', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const [first, second] = [await add(page, { Title: 'صب الأساس', Visibility: 'company' }), await add(page, { Title: 'بناء الجدار', Visibility: 'company' })];
  await page.goto(`/tasks/${second}#dependencies`);
  await page.getByRole('button', { name: 'إضافة مهمة تنتظرها هذه' }).click();
  const picker = page.locator('dialog[open]').last();
  await picker.getByRole('searchbox').fill('صب الأساس');
  await picker.locator('tbody tr', { hasText: 'صب الأساس' }).click();
  await picker.locator('button[type="submit"]').click();
  await page.locator('.task-records li', { hasText: 'صب الأساس' }).waitFor();
  await page.locator('.lz-callout', { hasText: 'لا يمكن بدء هذه المهمة بعد' }).waitFor();
  await page.locator('.task-records li', { hasText: 'صب الأساس' }).locator('[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'تعديل الارتباط' }).click();
  const dialog = page.locator('dialog[open]').last();
  await dialog.getByLabel('الفاصل بأيام العمل').fill('2');
  await dialog.getByRole('button', { name: 'حفظ' }).click();
  await page.locator('.task-records li', { hasText: 'بفاصل 2 يوم عمل' }).waitFor();
  await check(page, errors);

  const own = await add(page, { Title: 'ميزانية سرية' });
  await call(page, 'Tasks/Dependency/Add', { TaskId: second, BeforeId: own });
  const other = await open(browser, 'app-en', `/tasks/${second}#dependencies`);
  await other.locator('.task-records li', { hasText: 'A task you cannot see' }).waitFor();
  expect(await other.locator('body').textContent()).not.toContain('ميزانية سرية');
  /* And the other way round, on the task that comes first. */
  await other.goto(`/tasks/${first}#dependencies`);
  await other.locator('.task-records li', { hasText: 'بناء الجدار' }).waitFor();
  await page.context().close();
  await other.context().close();
}, 90_000);

test('a task repeats: the rule with its next days, a pause, one that is skipped', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const errors = errorsOf(page);
  const id = await add(page, { Title: 'Weekly report', DueDate: '2027-03-07' });
  await inPanel(page, id, 'recurrence');
  await page.getByRole('button', { name: 'Repeat this task' }).click();
  const dialog = page.locator('dialog[open]').last();
  await dialog.locator('.task-days li', { hasText: '14' }).waitFor();
  await dialog.locator('#rule-Every').fill('2');
  await dialog.getByLabel('Tuesday').check();
  await expect.poll(() => dialog.locator('.task-days li').first().textContent()).toContain('Tuesday');
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await dialog.locator('#rule-Every').fill('');
  await dialog.getByRole('button', { name: 'Save' }).click();
  await dialog.locator('.lz-errors').waitFor();
  await dialog.locator('#rule-Every').fill('2');
  await dialog.getByRole('button', { name: 'Save' }).click();
  await page.locator('.host-facts', { hasText: '2 weeks' }).waitFor();
  const next = page.locator('.task-checklist', { hasText: 'Next dates' }).locator('li');
  const [first] = await next.allTextContents();
  await next.first().getByRole('button', { name: /^Skip/ }).click();
  await expect.poll(async () => (await next.allTextContents())[0]).not.toBe(first);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.locator('.lz-callout', { hasText: 'The recurrence is paused' }).waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.getByRole('tab', { name: 'Activity' }).click();
  await page.locator('.host-history', { hasText: 'Paused the recurrence' }).waitFor();
  await page.context().close();
}, 90_000);

test('whoever completes a task with open subtasks is asked first, in a list and in the form, and only where the rule says so', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const { ProjectId } = await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code: 'ASK', Name: 'مشروع السؤال' } });
  const stateOf = (id: number) => sql<string>(`SELECT to_json("State") FROM "Tasks" WHERE "TaskId" = ${id}`);
  const top = await add(page, { Title: 'رأس الشجرة', ProjectId });
  const [first, second, third] = [await add(page, { Title: 'أولى', ProjectId, ParentId: top }), await add(page, { Title: 'ثانية', ProjectId, ParentId: top }), await add(page, { Title: 'ثالثة', ProjectId, ParentId: top })];
  for (const ParentId of [first, second, third]) await add(page, { Title: `تحت ${ParentId}`, ProjectId, ParentId });
  await inPanel(page, top, 'subtasks');
  const ask = page.getByRole('alertdialog', { name: 'إكمال المهمة قبل مهامها الفرعية؟' });
  const complete = page.getByRole('button', { name: 'إكمال: أولى' });
  await complete.click();
  await ask.getByText('تبقى مهام فرعية مفتوحة، عددها: 1.').waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  await ask.getByRole('button', { name: 'إلغاء' }).click();
  await ask.waitFor({ state: 'detached' });
  expect(stateOf(first)).not.toBe('done');
  await complete.click();
  await ask.getByRole('button', { name: 'إكمال', exact: true }).click();
  await expect.poll(() => stateOf(first)).toBe('done');

  /* The field of the status in the form asks the same. */
  await page.goto(`/tasks/${second}`);
  await page.locator('#task-StatusId').selectOption({ label: 'مكتملة' });
  /* Who presses again before the question is there is not asked twice. */
  let asked = 0;
  await page.route('**/Tasks/Subtask/BeforeDone', async route => { asked += 1; await new Promise(resolve => setTimeout(resolve, 300)); await route.continue(); });
  await page.keyboard.press('Control+S');
  await page.keyboard.press('Control+S');
  await ask.first().waitFor();
  await page.waitForTimeout(400);
  expect([asked, await ask.count()]).toEqual([1, 1]);
  await ask.getByRole('button', { name: 'إلغاء' }).click();
  await ask.waitFor({ state: 'detached' });
  expect(stateOf(second)).not.toBe('done');
  await page.keyboard.press('Control+S');
  await ask.getByRole('button', { name: 'إكمال', exact: true }).click();
  await expect.poll(() => stateOf(second)).toBe('done');

  await call(page, 'Tasks/Subtask/SaveRule', { ProjectId, WhenOpen: 'allow' });
  await inPanel(page, top, 'subtasks');
  await page.getByRole('button', { name: 'إكمال: ثالثة' }).click();
  await expect.poll(() => stateOf(third)).toBe('done');
  expect(await ask.count()).toBe(0);
  await page.context().close();
}, 90_000);
