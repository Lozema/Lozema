import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-11.2: tasks on the days of the reader. Each test has a project of its own, because all files share one database. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

/* The middle of the month in which the test runs, so that all days are on the page. */
const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date()).slice(0, 7);
const on = (day: number) => `${month}-${String(day).padStart(2, '0')}`;
const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const project = async (page: Page, Code: string, more: object = {}) => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code, Name: `مشروع ${Code}`, ...more } })).ProjectId;
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const stored = (id: number) => sql<(string | null)[]>(`SELECT json_build_array("StartDate", "StartTime", "DueDate", "DueTime") FROM "Tasks" WHERE "TaskId" = ${id}`);
const cell = (page: Page, day: number) => page.locator(`[data-day="${on(day)}"]`);
const task = (page: Page, id: number) => page.locator(`[data-event="${id}"]`);
const ready = (page: Page) => page.locator('.lz-events:not([aria-busy])').waitFor();
async function drag(page: Page, from: ReturnType<Page['locator']>, to: ReturnType<Page['locator']>) {
  const middle = async (one: typeof from) => { const { x, y, width, height } = (await one.boundingBox())!; return [x + width / 2, y + height / 2] as const; };
  const [a, b] = [await middle(from), await middle(to)];
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 });
  await page.mouse.move(...b, { steps: 4 });
  await page.mouse.up();
}

test('a task is dragged, stretched and added with the mouse, and the same with the keys', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const errors = errorsOf(page);
  const ProjectId = await project(page, 'CALA');
  const id = await add(page, { Title: 'مراجعة العقد', ProjectId, DueDate: on(10) });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(page);
  await drag(page, task(page, id), cell(page, 15));
  await expect.poll(() => stored(id)).toEqual([null, null, on(15), null]);
  await ready(page);
  await drag(page, task(page, id).locator('.lz-event-end'), cell(page, 17));
  await expect.poll(() => stored(id)).toEqual([on(15), null, on(17), null]);
  await ready(page);

  await task(page, id).first().locator('.lz-event').focus();
  await page.keyboard.press('Alt+ArrowUp');
  await page.keyboard.press('Alt+ArrowLeft');
  await page.keyboard.press('Alt+Shift+ArrowRight');
  expect(stored(id)).toEqual([on(15), null, on(17), null]);
  await page.keyboard.press('Enter');
  await expect.poll(() => stored(id)).toEqual([on(9), null, on(10), null]);
  await ready(page);

  /* The button of a day opens the form with this day. */
  await cell(page, 20).locator('.lz-month-day').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const form = page.getByRole('dialog', { name: 'مهمة جديدة' });
  await form.getByLabel('ما المطلوب؟').fill('إرسال النسخة');
  await page.keyboard.press('Enter');
  await cell(page, 20).locator('.lz-event', { hasText: 'إرسال النسخة' }).waitFor();
  expect(sql<unknown[]>(`SELECT json_build_array("DueDate", "ProjectId") FROM "Tasks" WHERE "ProjectId" = ${ProjectId} AND "Title" = 'إرسال النسخة'`)).toEqual([on(20), ProjectId]);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('hours move by the clock of the reader, and a new task takes the hour that was pressed', async () => {
  const page = await open(browser, 'app-en', '/tasks/mine');
  const ProjectId = await project(page, 'CALB');
  const id = await add(page, { Title: 'Call the supplier', ProjectId, StartDate: on(12), StartTime: '10:00', DueDate: on(12), DueTime: '11:00', TimeZone: 'Africa/Cairo' });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(page);
  /* Riyadh is an hour before Cairo in winter and shares its hour in summer. */
  const [before] = await call<{ Items: { Start: string }[] }>(page, 'Tasks/Calendar/Read', { From: on(12), To: on(12), TimeZone: 'Asia/Riyadh', ProjectId }).then(answer => answer.Items);
  await cell(page, 12).locator('.lz-month-day').click();
  await page.locator('.lz-hours').waitFor();
  await task(page, id).locator('.lz-event').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await page.keyboard.press('Alt+ArrowDown');
  await page.keyboard.press('Enter');
  /* The clocks of the task stay those of Cairo. */
  await expect.poll(() => stored(id)).toEqual([on(12), '10:30', on(12), '11:30']);
  await page.locator(`[data-event="${id}"] .lz-event`, { hasText: before!.Start.slice(11, 13) }).waitFor();
  const grid = (await page.locator('.lz-hours-grid').boundingBox())!;
  await page.locator('.lz-hours').evaluate(box => { box.scrollTop = 0; });
  const top = (await page.locator('.lz-hours-grid').boundingBox())!;
  await page.mouse.click(grid.x + 30, top.y + (top.height / 24) * 3.1);
  const form = page.getByRole('dialog', { name: 'New task' });
  expect(await form.getByLabel('Time', { exact: true }).inputValue()).toBe('03:00');
  await form.getByLabel('What needs').or(form.locator('#new-task-Title')).first().fill('Early delivery');
  await page.keyboard.press('Enter');
  await page.locator('.lz-event', { hasText: 'Early delivery' }).waitFor();
  expect(sql<unknown[]>(`SELECT json_build_array("DueDate", "DueTime", "TimeZone") FROM "Tasks" WHERE "Title" = 'Early delivery'`)).toEqual([on(12), '03:00', 'Asia/Riyadh']);
  await page.context().close();
}, 90_000);

test.each(['Pacific/Kiritimati', 'America/Los_Angeles', 'Africa/Cairo'])('a day stays the same day in %s, also after it was moved there', async timezoneId => {
  const page = await open(browser, 'app-ar', '/tasks/mine', { timezoneId });
  const code = `CAL${timezoneId.slice(-3).toUpperCase()}`;
  const ProjectId = await project(page, code);
  const id = await add(page, { Title: 'يوم التسليم', ProjectId, StartDate: on(11), DueDate: on(12) });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(page);
  const days = () => task(page, id).evaluateAll(all => all.map(one => one.closest<HTMLElement>('[data-day]')!.dataset['day']));
  expect(await days()).toEqual([on(11), on(12)]);
  await drag(page, task(page, id).first(), cell(page, 18));
  await expect.poll(() => stored(id)).toEqual([on(18), null, on(19), null]);
  await ready(page);
  expect(await days()).toEqual([on(18), on(19)]);
  await page.context().close();
}, 60_000);

test('a phone begins with the list, and there the dates change with a form', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine', { viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = errorsOf(page);
  const ProjectId = await project(page, 'CALP');
  const id = await add(page, { Title: 'زيارة الفرع', ProjectId, DueDate: on(14) });
  const free = await add(page, { Title: 'بلا يوم بعد', ProjectId });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(page);
  await page.locator('.lz-agenda').waitFor();
  await task(page, id).locator('.lz-event').tap();
  await page.getByRole('button', { name: 'تغيير الموعد' }).tap();
  const form = page.getByRole('dialog', { name: 'تغيير الموعد' });
  /* An hour without its day is refused before anything is sent. */
  await form.getByLabel('ساعة البداية').fill('09:00');
  await form.locator('button[type="submit"]').tap();
  await form.locator('.lz-errors').waitFor();
  await form.getByLabel('ساعة البداية').fill('');
  await form.getByLabel('ساعة الاستحقاق').fill('16:30');
  await form.locator('button[type="submit"]').tap();
  await expect.poll(() => stored(id)).toEqual([null, null, on(14), '16:30']);

  /* One without a day comes onto the calendar from the list below it. */
  await page.getByRole('button', { name: 'تاريخ الاستحقاق: بلا يوم بعد' }).tap();
  await page.getByRole('menuitem', { name: 'اليوم', exact: true }).tap();
  await task(page, free).waitFor();
  await page.getByText('لكل المهام المعروضة موعد.').waitFor();
  await ready(page);
  /* The menu of the application comes back to its place at the side first. */
  await page.setViewportSize({ width: 1280, height: 800 });
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 60_000);

test('a day of a series can be created early or skipped, and not dragged', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const ProjectId = await project(page, 'CALR');
  const first = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date());
  const id = await add(page, { Title: 'جرد يومي', ProjectId, DueDate: first });
  await call(page, 'Tasks/Recurrence/Save', { TaskId: id, Rule: { Unit: 'day', Every: 1, From: first }, TimeZone: 'Asia/Riyadh' });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}&view=agenda`);
  await page.getByRole('button', { name: 'التالي' }).click();
  await ready(page);
  const planned = page.locator('.lz-event-planned');
  await expect.poll(() => planned.count()).toBeGreaterThan(27);
  const all = await planned.count();
  expect(await planned.first().getAttribute('aria-keyshortcuts')).toBeNull();
  await planned.nth(1).click();
  await page.getByRole('button', { name: 'تخطي هذه المرة' }).click();
  await expect.poll(() => planned.count()).toBe(all - 1);
  await planned.nth(1).click();
  await page.getByRole('button', { name: 'إنشاؤها الآن' }).click();
  await expect.poll(() => page.locator('.lz-event:not(.lz-event-planned)').count()).toBe(1);
  await page.context().close();
}, 60_000);

test('nobody sees the day of a task that is not theirs to see, and whoever only reads moves nothing', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const [reader, editor] = await Promise.all([open(browser, 'demo-viewer', '/tasks/mine'), open(browser, 'demo-editor', '/tasks/mine')]);
  const person = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
  const ProjectId = await project(page, 'CALS', { Members: [{ UserId: person('demo-viewer'), Role: 'viewer' }] });
  const shown = await add(page, { Title: 'يراها القارئ', ProjectId, DueDate: on(16), Visibility: 'project' });
  const hidden = await add(page, { Title: 'سر لا يظهر', ProjectId, DueDate: on(16), Visibility: 'private' });
  await reader.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(reader);
  await task(reader, shown).waitFor();
  expect(await task(reader, hidden).count()).toBe(0);
  expect(await task(reader, shown).locator('.lz-event-end').count()).toBe(0);
  await drag(reader, task(reader, shown), cell(reader, 18));
  await editor.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(editor);
  expect(await editor.locator('.lz-event').count()).toBe(0);
  expect(stored(shown)).toEqual([null, null, on(16), null]);
  for (const one of [page, reader, editor]) await one.context().close();
}, 60_000);

test('what the server refuses goes back to its day and says why', async () => {
  const page = await open(browser, 'app-ar', '/tasks/mine');
  const ProjectId = await project(page, 'CALC');
  const id = await add(page, { Title: 'غيّرها زميل', ProjectId, DueDate: on(10) });
  await page.goto(`/tasks/calendar?who=all&project=${ProjectId}`);
  await ready(page);
  const { Entity } = await call<{ Entity: { Version: number } }>(page, 'Tasks/Task/Retrieve', { TaskId: id });
  await call(page, 'Tasks/Task/Update', { TaskId: id, Version: Entity.Version, Entity: { DueDate: on(11) } });
  await drag(page, task(page, id), cell(page, 15));
  await page.locator('.lz-toast', { hasText: /./ }).waitFor();
  await cell(page, 11).locator(`[data-event="${id}"]`).waitFor();
  expect(stored(id)).toEqual([null, null, on(11), null]);
  await page.context().close();
}, 60_000);
