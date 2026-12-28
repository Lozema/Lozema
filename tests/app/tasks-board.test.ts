import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-07: the board. Each test has a project of its own, because the files share one database. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

/* On a window that was a phone the side menu comes in first, and its colors are measured only when it is there. */
const wide = async (page: Page) => { await page.setViewportSize({ width: 1280, height: 760 }); await settled(page); };
/** `check` leaves the page as narrow as a phone. */
const look = async (page: Page, errors: readonly string[]) => { await wide(page); await check(page, errors); await wide(page); };
const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const add = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const project = async (page: Page, Code: string, Name: string): Promise<number> => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code, Name } })).ProjectId;
const status = (meaning: string) => sql<number>(`SELECT "StatusId" FROM "TaskStatuses" JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."IsDefault" AND "Category" = '${meaning}' LIMIT 1`);
const stateOf = (id: number) => sql<string>(`SELECT to_json("State") FROM "Tasks" WHERE "TaskId" = ${id}`);
const cell = (page: Page, column: number | string, lane = '') => page.locator(`[data-cell][data-column="${column}"][data-lane="${lane}"]`);
const card = (page: Page, id: number) => page.locator(`.lz-kanban [data-card="${id}"]`);
const cards = (where: Locator) => where.locator('[data-card]').evaluateAll(all => all.map(one => Number((one as HTMLElement).dataset['card'])));
const focused = (page: Page) => page.evaluate(() => Number(document.activeElement?.closest<HTMLElement>('[data-card]')?.dataset['card'] ?? 0));
const said = (page: Page) => page.evaluate(() => [...document.querySelectorAll('[aria-live], [role="status"], output')].map(one => one.textContent).join(' | '));

/** Three cards in "to do" of a project of their own. */
async function board(person: 'app-ar' | 'app-en', code: string, options = {}) {
  const page = await open(browser, person, '/tasks/board', options);
  const errors = errorsOf(page);
  const own = await project(page, code, code);
  const ids = [await add(page, { Title: 'One', ProjectId: own, Priority: 'high' }), await add(page, { Title: 'Two', ProjectId: own, Priority: 'low' }), await add(page, { Title: 'Three', ProjectId: own, Priority: 'low' })] as const;
  const [todo, active, done] = [status('todo'), status('active'), status('done')];
  await page.goto(`/tasks/board?project=${own}`);
  await card(page, ids[0]).waitFor();
  return { page, errors, own, ids, todo, active, done };
}
async function drag(page: Page, id: number, to: Locator, below: number) {
  const from = (await card(page, id).locator('.lz-kanban-title').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + 5);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 12, from.y + 14, { steps: 3 });
  const there = (await to.boundingBox())!;
  await page.mouse.move(there.x + there.width / 2, there.y + below, { steps: 6 });
  await page.mouse.up();
}

test('a card is dragged into another column and between two others, and stays there', async () => {
  const { page, errors, ids: [one, two, three], todo, active } = await board('app-ar', 'BOARDDRAG');
  /* A slow server. The next card can be taken while the board is still read anew. */
  await page.route('**/Services/Tasks/Board/Read', async route => { await new Promise(resolve => { setTimeout(resolve, 700); }); await route.continue(); });
  await drag(page, one, cell(page, active), 80);
  await expect.poll(() => cards(cell(page, active))).toEqual([one]);
  await expect.poll(() => stateOf(one)).toBe('active');
  /* The press at the end of a drag does not open the task. */
  expect(new URL(page.url()).searchParams.get('task')).toBeNull();
  await drag(page, three, card(page, two), 4);
  await expect.poll(() => cards(cell(page, todo))).toEqual([three, two]);
  await expect.poll(() => sql<number[]>(`SELECT json_agg("TaskId" ORDER BY "Position") FROM "Tasks" WHERE "TaskId" IN (${two}, ${three})`)).toEqual([three, two]);
  await page.reload();
  await card(page, one).waitFor();
  expect([await cards(cell(page, todo)), await cards(cell(page, active))]).toEqual([[three, two], [one]]);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('everything also goes with the keys: the focus stays on the card, and the new place is said', async () => {
  const { page, errors, ids: [one, two, three], todo, active } = await board('app-ar', 'BOARDKEYS');
  await card(page, two).locator('.lz-kanban-title a').focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect.poll(() => cards(cell(page, todo))).toEqual([two, one, three]);
  expect(await focused(page)).toBe(two);
  /* In Arabic the next column stands on the left. */
  await page.keyboard.press('Alt+ArrowLeft');
  await expect.poll(() => cards(cell(page, active))).toEqual([two]);
  expect(await focused(page)).toBe(two);
  expect(await said(page)).toContain('انتقلت "Two" إلى قيد التنفيذ، الموضع 1 من 1');
  await expect.poll(() => stateOf(two)).toBe('active');

  await card(page, one).getByRole('button').click();
  await page.getByRole('menuitem', { name: 'نقل إلى', exact: true }).click();
  await page.getByRole('menuitem', { name: 'مكتملة' }).click();
  await expect.poll(() => stateOf(one)).toBe('done');
  expect(await focused(page)).toBe(one);

  /* Enter opens the card, and F2 writes its title. */
  await card(page, three).locator('.lz-kanban-title a').focus();
  await page.keyboard.press('F2');
  await page.keyboard.press('Control+a');
  await page.keyboard.type('Renamed');
  await page.keyboard.press('Enter');
  await card(page, three).getByText('Renamed').waitFor();
  await expect.poll(() => sql<string>(`SELECT to_json("Title") FROM "Tasks" WHERE "TaskId" = ${three}`)).toBe('Renamed');
  expect(await focused(page)).toBe(three);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('a full column gives the card back and says why, and a card that somebody moved first shows where it is', async () => {
  const { page, errors, own, ids: [one, two], todo, active, done } = await board('app-en', 'BOARDFULL');
  /* The button stays under the pointer when it is explained. */
  const options = page.getByRole('button', { name: 'Options of In progress' });
  const before = await options.boundingBox();
  await options.hover();
  await page.getByRole('tooltip', { name: 'Options of In progress' }).waitFor();
  expect(await options.boundingBox()).toEqual(before);
  await options.click();
  await page.getByRole('menuitem', { name: 'Set limit' }).click();
  const dialog = page.locator('dialog[open]');
  await dialog.getByLabel('Most cards').fill('1');
  await dialog.getByLabel('Refuse more cards at the limit').check();
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "TaskColumnLimits" WHERE "ProjectId" = ${own} AND "StatusId" = ${active} AND "Most" = 1 AND "Refuses"`)).toBe(1);
  await card(page, one).locator('.lz-kanban-title a').focus();
  await page.keyboard.press('Alt+ArrowRight');
  await page.getByText('The column has reached its limit: 1 of 1').first().waitFor({ state: 'attached' });
  await expect.poll(() => stateOf(one)).toBe('active');
  await card(page, two).locator('.lz-kanban-title a').focus();
  await page.keyboard.press('Alt+ArrowRight');
  await page.locator('.lz-toast').filter({ hasText: 'its limit is 1' }).waitFor();
  await expect.poll(() => cards(cell(page, todo))).toContain(two);
  expect(stateOf(two)).toBe('todo');
  await expect.poll(() => focused(page)).toBe(two);

  /* Somebody else finishes it while this page still shows it in "to do". */
  await call(page, 'Tasks/Task/UpdateMany', { TaskIds: [two], Entity: { StatusId: done } });
  await page.getByRole('button', { name: 'Options for Two' }).or(card(page, two).getByRole('button')).first().click();
  await page.getByRole('menuitem', { name: 'Move to', exact: true }).click();
  await page.getByRole('menuitem', { name: 'In review' }).click();
  await page.locator('.lz-toast').filter({ hasText: 'Somebody changed it before you' }).waitFor();
  await expect.poll(() => cards(cell(page, done))).toEqual([two]);
  expect(stateOf(two)).toBe('done');
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('two people move cards at the same time, and nothing is lost', async () => {
  const { page, ids: [one, two, three], own, active, done } = await board('app-en', 'BOARDTWO');
  const other = await open(browser, 'app-ar', `/tasks/board?project=${own}`);
  await card(other, three).waitFor();
  await Promise.all([
    (async () => { await card(page, one).locator('.lz-kanban-title a').focus(); await page.keyboard.press('Alt+ArrowRight'); })(),
    (async () => { await card(other, two).locator('.lz-kanban-title a').focus(); await other.keyboard.press('Alt+ArrowLeft'); })(),
  ]);
  await expect.poll(() => [stateOf(one), stateOf(two)]).toEqual(['active', 'active']);
  /* Each board reads itself anew after its own move. */
  await page.reload();
  await expect.poll(async () => (await cards(cell(page, active))).toSorted()).toEqual([one, two].toSorted());
  expect(await cards(cell(page, done))).toEqual([]);
  await Promise.all([page.context().close(), other.context().close()]);
}, 90_000);

test('lanes, and a quick card that gets the status of its column and the value of its lane', async () => {
  const { page, errors, own, ids: [one], todo, active } = await board('app-en', 'BOARDLANES');
  await page.getByRole('button', { name: 'Lanes' }).click();
  await page.getByRole('menuitemradio', { name: 'Priority' }).click();
  await cell(page, todo, 'high').waitFor();
  expect(new URL(page.url()).searchParams.get('lanes')).toBe('priority');
  expect(await cards(cell(page, todo, 'high'))).toEqual([one]);
  await cell(page, active, 'low').getByRole('button').click();
  await page.keyboard.type('Quick one');
  await page.keyboard.press('Enter');
  await cell(page, active, 'low').getByText('Quick one').waitFor();
  expect(sql(`SELECT json_build_object('s', "State", 'p', "Priority") FROM "Tasks" WHERE "ProjectId" = ${own} AND "Title" = 'Quick one'`)).toEqual({ s: 'active', p: 'low' });
  /* The field stays for the next card. */
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('INPUT');
  await page.keyboard.press('Escape');
  /* A new lane is a new priority. */
  await drag(page, one, cell(page, todo, 'low'), 60);
  await expect.poll(() => sql<string>(`SELECT to_json("Priority") FROM "Tasks" WHERE "TaskId" = ${one}`)).toBe('low');
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('what a card shows and which columns stand there go with the person, and the search counts here too', async () => {
  const { page, errors, own, ids: [one, two], todo, done } = await board('app-en', 'BOARDLOOK');
  await page.getByRole('button', { name: 'Board settings' }).click();
  const settings = page.locator('.task-settings');
  await settings.getByText('Compact').click();
  await settings.getByLabel('Number').uncheck();
  const kept = page.waitForResponse('**/Settings/SavedView/SetLayout');
  await settings.getByLabel('Completed').uncheck();
  await kept;
  await expect.poll(() => cell(page, done).count()).toBe(0);
  await look(page, errors);
  await page.reload();
  await card(page, one).waitFor();
  expect([await cell(page, done).count(), await card(page, one).locator('.task-number').count(), await page.locator('.task-board-place[data-compact]').count()]).toEqual([0, 0, 1]);
  await page.goto(`/tasks/board?project=${own}&q=${encodeURIComponent('priority:high')}`);
  await card(page, one).waitFor();
  expect(await card(page, two).count()).toBe(0);
  await page.getByRole('button', { name: 'Fold To do' }).click();
  await expect.poll(() => cell(page, todo).getAttribute('data-folded')).toBe('true');
  await look(page, errors);
  await page.waitForTimeout(700);
  await call(page, 'Settings/SavedView/SetLayout', { List: 'board' });
  await page.context().close();
}, 90_000);

test('a finger scrolls the board, and carries a card after it has rested on it', async context => {
  if (browser.browserType().name() !== 'chromium') return context.skip('Only Chromium can be told to touch and to move.');
  const { page, errors, ids: [one, two, three], todo } = await board('app-ar', 'BOARDTOUCH', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const finger = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  /* The board begins with the first column, and "to do" is the second. */
  await card(page, three).scrollIntoViewIfNeeded();
  await cell(page, todo).evaluate(column => column.scrollIntoView({ inline: 'center', block: 'start' }));
  await page.waitForTimeout(300);
  const from = (await card(page, three).locator('.lz-kanban-title').boundingBox())!;
  const to = (await card(page, one).boundingBox())!;
  const [x, y] = [from.x + from.width / 2, from.y + 8];
  await touch('touchStart', x, y);
  await page.waitForTimeout(500);
  for (let step = 1; step <= 8; step++) await touch('touchMove', x, y + ((to.y + 6 - y) * step) / 8);
  await touch('touchEnd');
  await expect.poll(() => cards(cell(page, todo))).toEqual([three, one, two]);
  await look(page, errors);
  await page.context().close();
  return undefined;
}, 90_000);
