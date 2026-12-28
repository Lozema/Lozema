import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-12: the tasks of a project over time. Each test has a project of its own, because all files share one database. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

/* The next Sunday: Friday and Saturday are days off, so the days after it say what the calendar of work does. */
const today = new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date())}T00:00Z`);
const day = (count: number) => new Date(today.getTime() + (7 - today.getUTCDay() + count) * 864e5).toISOString().slice(0, 10);
const DAY = 14;
const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const project = async (page: Page, Code: string, more: object = {}) => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code, Name: `مشروع ${Code}`, ...more } })).ProjectId;
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const wait = (page: Page, BeforeId: number, TaskId: number) => call(page, 'Tasks/Dependency/Add', { TaskId, BeforeId });
const stored = (id: number) => sql<(string | null)[]>(`SELECT json_build_array("StartDate", "DueDate") FROM "Tasks" WHERE "TaskId" = ${id}`);
const person = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
const bar = (page: Page, id: number) => page.locator(`[data-bar="${id}"]`);
const line = (page: Page, id: number) => page.locator(`[data-task="${id}"]`);
const boxOf = async (page: Page, id: number) => (await bar(page, id).boundingBox())!;
async function visit(page: Page, ProjectId: number, more = '') {
  await page.goto(`/tasks/timeline?project=${ProjectId}${more}`);
  await page.locator('.gantt-row').first().waitFor();
  await settled(page);
}
/** So many days later, whichever way the time runs. */
async function drag(page: Page, id: number, days: number, edge?: 'start' | 'end') {
  const { x, y, width, height } = (await (edge ? bar(page, id).locator(`[data-edge="${edge}"]`) : bar(page, id)).boundingBox())!;
  const sign = await page.evaluate(() => (document.dir === 'rtl' ? -1 : 1));
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + sign * days * DAY, y + height / 2, { steps: 6 });
  await page.mouse.up();
}

test('a task moves with the mouse only after the list of what follows was confirmed', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const ProjectId = await project(page, 'TLA');
  const first = await add(page, { Title: 'حجز القاعة', ProjectId, StartDate: day(0), DueDate: day(1) });
  const second = await add(page, { Title: 'تصميم الجناح', ProjectId, StartDate: day(2), DueDate: day(4) });
  const alone = await add(page, { Title: 'لا ينتظرها أحد', ProjectId, StartDate: day(0), DueDate: day(1) });
  await wait(page, first, second);
  await visit(page, ProjectId);

  /* In Arabic the time runs from right to left: what comes later is further left. */
  const [one, two] = [await boxOf(page, first), await boxOf(page, second)];
  expect(two.x + two.width).toBeCloseTo(one.x, 0);
  expect(two.width).toBeCloseTo(3 * DAY, 0);
  expect(await page.locator('.gantt-time path[data-link]').count()).toBe(1);

  await drag(page, first, 7);
  const dialog = page.getByRole('dialog', { name: 'تواريخ جديدة' });
  await dialog.getByText('تصميم الجناح').waitFor();
  expect([stored(first), stored(second)]).toEqual([[day(0), day(1)], [day(2), day(4)]]);
  /* The check looks at a phone last, which has no bars. */
  await check(page, errors);
  /* Wide enough that the bar does not come near the edge, where the time scrolls along with the hand. */
  await page.setViewportSize({ width: 1600, height: 760 });
  await dialog.getByRole('button', { name: 'إلغاء' }).click();
  await dialog.waitFor({ state: 'detached' });
  /* The bar goes back to its place, beside the one that waits for it. */
  await expect.poll(async () => { const [now, next] = [await boxOf(page, first), await boxOf(page, second)]; return Math.round(now.x - next.x - next.width); }).toBe(0);
  expect([stored(first), stored(second)]).toEqual([[day(0), day(1)], [day(2), day(4)]]);

  await drag(page, first, 7);
  await dialog.getByRole('button', { name: 'نقل الكل (2)' }).click();
  await expect.poll(() => [stored(first), stored(second)]).toEqual([[day(7), day(8)], [day(9), day(11)]]);
  await dialog.waitFor({ state: 'detached' });
  await settled(page);

  /* Only the own one: the other stays, although it now begins too early. */
  await drag(page, first, 1, 'end');
  await dialog.getByRole('button', { name: 'نقل ما اخترته فقط' }).click();
  await expect.poll(() => [stored(first), stored(second)]).toEqual([[day(7), day(9)], [day(9), day(11)]]);
  await dialog.waitFor({ state: 'detached' });
  await settled(page);

  /* Nothing follows from this one, so nobody is asked. */
  await drag(page, alone, 2);
  await expect.poll(() => stored(alone)).toEqual([day(2), day(3)]);
  expect(await dialog.count()).toBe(0);
  await settled(page);
  /* Escape lets go of the bar. */
  const { x, y } = await boxOf(page, alone);
  await page.mouse.move(x + 10, y + 5);
  await page.mouse.down();
  await page.mouse.move(x - 60, y + 5, { steps: 4 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await settled(page);
  expect(stored(alone)).toEqual([day(2), day(3)]);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('the keys do all that the mouse does, and the menu opens the dates as fields', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const errors = errorsOf(page);
  const ProjectId = await project(page, 'TLB');
  const parent = await add(page, { Title: 'Prepare the fair', ProjectId, StartDate: day(0), DueDate: day(4) });
  const child = await add(page, { Title: 'Rent the hall', ProjectId, ParentId: parent, StartDate: day(0), DueDate: day(1) });
  await visit(page, ProjectId);
  await page.getByRole('treegrid', { name: 'Timeline' }).waitFor();
  await line(page, parent).focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => line(page, child).count()).toBe(0);
  expect(await line(page, parent).getAttribute('aria-expanded')).toBe('false');
  await page.keyboard.press('ArrowRight');
  await line(page, child).waitFor();
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement).dataset['task'])).toBe(String(child));

  await page.keyboard.press('Alt+ArrowRight');
  await page.keyboard.press('Alt+ArrowRight');
  await page.keyboard.press('Alt+Shift+ArrowRight');
  await page.keyboard.press('Escape');
  await settled(page);
  expect(stored(child)).toEqual([day(0), day(1)]);
  await page.keyboard.press('Alt+ArrowRight');
  await page.keyboard.press('Alt+Shift+ArrowRight');
  expect(stored(child)).toEqual([day(0), day(1)]);
  await page.keyboard.press('Enter');
  await expect.poll(() => stored(child)).toEqual([day(1), day(3)]);
  await settled(page);

  await line(page, child).hover();
  await line(page, child).locator('.gantt-menu button').click();
  await page.getByRole('menuitem', { name: 'Change the dates' }).click();
  const form = page.locator('dialog[open]');
  await form.getByLabel('Start date').first().fill(day(4).split('-').toReversed().join('/'));
  await form.locator('button[type=submit]').click();
  /* A start after the end is refused in the form. */
  await form.locator('.lz-errors').waitFor();
  expect(stored(child)).toEqual([day(1), day(3)]);
  await form.getByLabel('Due date').first().fill(day(4).split('-').toReversed().join('/'));
  await form.locator('button[type=submit]').click();
  await expect.poll(() => stored(child)).toEqual([day(4), day(4)]);

  await line(page, child).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(url => url.searchParams.get('task') === String(child));
  await page.context().close();
  expect(errors).toEqual([]);
}, 90_000);

test('hidden tasks are counted and never named, and whoever only reads moves nothing', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const [editor, reader] = await Promise.all([open(browser, 'demo-editor', '/tasks/mine'), open(browser, 'demo-viewer', '/tasks/mine')]);
  const ProjectId = await project(page, 'TLC', { Members: [{ UserId: person('demo-editor'), Role: 'member' }, { UserId: person('demo-viewer'), Role: 'viewer' }] });
  const first = await add(page, { Title: 'يعدلها العضو', ProjectId, StartDate: day(0), DueDate: day(1), AssigneeId: person('demo-editor'), Visibility: 'project' });
  const hidden = await add(page, { Title: 'سر لا يظهر', ProjectId, StartDate: day(2), DueDate: day(3), Visibility: 'people' });
  /* That a private one exists is nobody's business, not even as a number. */
  const own = await add(page, { Title: 'سر لا يظهر أبدًا', ProjectId, StartDate: day(2), DueDate: day(3), Visibility: 'private' });
  await wait(page, first, hidden);
  await wait(page, first, own);

  await visit(editor, ProjectId, '&critical=1');
  expect(await line(editor, hidden).or(line(editor, own)).count()).toBe(0);
  expect(await editor.locator('path[data-link]').count()).toBe(0);
  await editor.getByText('في المشروع مهام لا تراها').waitFor();
  await drag(editor, first, 7);
  const dialog = editor.getByRole('dialog', { name: 'تواريخ جديدة' });
  await dialog.getByText('مهام أخرى لا تراها تتأثر أيضًا، ولن تُنقل. عددها: 1').waitFor();
  expect(await editor.locator('body').textContent()).not.toContain('سر لا يظهر');
  await dialog.getByRole('button', { name: 'نقل مع ذلك' }).click();
  await expect.poll(() => stored(first)).toEqual([day(7), day(8)]);
  expect([stored(hidden), stored(own)]).toEqual([[day(2), day(3)], [day(2), day(3)]]);

  await visit(reader, ProjectId);
  expect(await line(reader, hidden).or(line(reader, own)).count()).toBe(0);
  expect(await bar(reader, first).getAttribute('data-free')).toBeNull();
  expect(await reader.locator('.gantt-edge').count()).toBe(0);
  await drag(reader, first, 2);
  await line(reader, first).focus();
  await reader.keyboard.press('Alt+ArrowLeft');
  await reader.keyboard.press('Enter');
  await reader.getByRole('button', { name: 'الخطة المرجعية' }).click();
  expect(await reader.getByRole('menuitem', { name: 'حفظ الخطة الحالية' }).count()).toBe(0);
  expect(stored(first)).toEqual([day(7), day(8)]);
  await Promise.all([page, editor, reader].map(one => one.context().close()));
}, 90_000);

test('a plan is kept, compared and removed, and the critical path is marked', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const ProjectId = await project(page, 'TLD', { Milestones: [{ Name: 'توقيع العقد', DueDate: day(3) }] });
  const first = await add(page, { Title: 'الأولى', ProjectId, StartDate: day(0), DueDate: day(1) });
  const second = await add(page, { Title: 'الثانية', ProjectId, StartDate: day(2), DueDate: day(4) });
  const short = await add(page, { Title: 'القصيرة', ProjectId, StartDate: day(0), DueDate: day(0) });
  await wait(page, first, second);
  await visit(page, ProjectId);
  await page.getByText('توقيع العقد').first().waitFor();
  await page.getByRole('button', { name: 'الخطة المرجعية' }).click();
  await page.getByRole('menuitem', { name: 'حفظ الخطة الحالية' }).click();
  await page.locator('dialog[open]').getByLabel('اسم الخطة').fill('الخطة الأولى');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'الخطة المرجعية: الخطة الأولى' }).waitFor();
  await expect.poll(() => page.locator('.gantt-baseline').count()).toBe(3);

  await drag(page, short, 1);
  await expect.poll(() => stored(short)).toEqual([day(1), day(1)]);
  await settled(page);
  const old = (await line(page, short).locator('.gantt-baseline').boundingBox())!;
  const now = await boxOf(page, short);
  expect(old.x - now.x).toBeCloseTo(DAY, 0);

  await page.getByText('المسار الحرج', { exact: true }).click();
  await page.getByText('عددها: 2.').waitFor();
  expect(await page.locator('.gantt-is-critical').evaluateAll(all => all.map(one => Number((one as HTMLElement).dataset['bar'])))).toEqual([first, second]);
  expect(await page.locator('path[data-link].lz-link-strong').count()).toBe(1);
  /* The list says in words what the bars show. */
  await page.getByText('قائمة فقط').click();
  await expect.poll(() => line(page, first).textContent()).toContain('على المسار الحرج');
  await expect.poll(() => line(page, short).textContent()).toContain('مهلة: 3 يوم عمل');
  await check(page, errors);

  await page.getByRole('button', { name: 'الخطة المرجعية: الخطة الأولى' }).click();
  await page.getByRole('menuitem', { name: 'حذف الخطة المعروضة' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'حذف', exact: true }).click();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "ProjectBaselines" WHERE "ProjectId" = ${ProjectId}`)).toBe(0);
  await page.context().close();
}, 90_000);

test('each scale shows the same dates, and a phone gets the list', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const ProjectId = await project(page, 'TLE');
  const id = await add(page, { Title: 'أربعة أسابيع', ProjectId, StartDate: day(0), DueDate: day(27) });
  await visit(page, ProjectId);
  const widths: number[] = [];
  for (const name of ['أيام', 'أسابيع', 'شهور', 'أرباع']) {
    await page.locator('.task-filters').getByText(name, { exact: true }).click();
    await settled(page);
    widths.push((await boxOf(page, id)).width / 28);
    await page.locator('.gantt-today').waitFor();
  }
  expect(widths.toSorted((a, b) => b - a)).toEqual(widths);
  expect(new Set(widths).size).toBe(4);
  await page.context().close();

  for (const width of [360, 430]) {
    const phone = await open(browser, 'app-ar', '/tasks/mine', { viewport: { width, height: 800 }, hasTouch: true });
    /* Safari's engine reports a request as an error of the page when somebody leaves before its answer. */
    await phone.waitForLoadState('networkidle');
    const errors = errorsOf(phone);
    await visit(phone, ProjectId);
    expect(await phone.locator('.gantt-bar').count()).toBe(0);
    await line(phone, id).locator('.gantt-menu button').tap();
    await phone.getByRole('menuitem', { name: 'تغيير التواريخ' }).waitFor();
    await phone.keyboard.press('Escape');
    expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await phone.setViewportSize({ width: 1280, height: 800 });
    await settled(phone);
    await check(phone, errors);
    await phone.context().close();
  }
}, 90_000);

test('a project with 620 tasks is loaded in parts and stays quick', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const ProjectId = await project(page, 'TLF');
  const one = await add(page, { Title: 'مهمة 0', ProjectId, StartDate: day(0), DueDate: day(1) });
  sql(`WITH added AS (INSERT INTO "Tasks" ("CompanyId", "ProjectId", "Title", "Kind", "StatusId", "State", "Priority", "Visibility", "OwnerId", "Position", "StartDate", "DueDate", "InsertDate", "InsertUserId")
    SELECT t."CompanyId", t."ProjectId", 'مهمة ' || n, t."Kind", t."StatusId", t."State", t."Priority", t."Visibility", t."OwnerId", t."Position" + n, t."StartDate" + n % 40, t."DueDate" + n % 40 + n % 5, now(), t."InsertUserId" FROM "Tasks" t, generate_series(1, 619) n WHERE t."TaskId" = ${one} RETURNING "TaskId") SELECT to_json(count(*)) FROM added`);
  await page.goto(`/tasks/timeline?project=${ProjectId}`);
  await page.getByText('حُمّل 500 من 620').waitFor();
  await settled(page);
  /* Only what is in sight is drawn. */
  expect(await page.locator('.gantt-row').count()).toBeLessThan(60);
  await page.evaluate(() => {
    const long: number[] = [];
    Object.assign(window, { long });
    new PerformanceObserver(list => long.push(...list.getEntries().map(entry => entry.duration))).observe({ type: 'longtask' });
  });
  const longest = () => page.evaluate(() => { const { long } = window as unknown as { long: number[] }; const most = Math.max(0, ...long); long.length = 0; return most; });
  await page.evaluate(async () => {
    const box = document.querySelector('.gantt')!;
    for (let step = 0; step < 40; step++) {
      box.scrollTop += 200;
      box.scrollLeft -= 20;
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  });
  expect(await longest(), 'longest work while scrolling, ms').toBeLessThanOrEqual(50);
  await page.locator('.gantt').evaluate(box => { box.scrollTop = 0; box.scrollLeft = 0; });
  await page.getByRole('button', { name: 'اليوم', exact: true }).click();
  await settled(page);
  await longest();
  await drag(page, one, 3);
  await expect.poll(() => stored(one)).toEqual([day(3), day(4)]);
  await page.locator('.gantt-row').first().focus();
  await page.keyboard.press('End');
  await expect.poll(() => page.locator('.gantt').getAttribute('style')).toContain('--lz-columns: 620');
  await page.keyboard.press('Home');
  await page.keyboard.press('End');
  await page.getByText('مهمة 619', { exact: true }).waitFor();
  expect(await page.getByText('حُمّل 500').count()).toBe(0);
  await page.context().close();
}, 90_000);
