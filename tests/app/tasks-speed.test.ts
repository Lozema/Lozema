import fs from 'node:fs';
import path from 'node:path';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { isChromium, launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { open, sql } from './app.ts';
import { filledProject } from './taskData.ts';

/* TM-19.2: the budgets "In the browser" of docs/tasks/performance.md, with 8 columns and 400 cards, 520 tasks on the timeline and 520 in a month. Never raise one because it is missed.
   Only Chromium tells its long tasks and its memory. The numbers go to artifacts/tasks-speed.jsonl. */
const NUMBERS = path.join(ROOT, 'artifacts/tasks-speed.jsonl');
const note = (what: string, value: number, budget: number) => { fs.appendFileSync(NUMBERS, `${JSON.stringify({ what, value: Math.round(value * 10) / 10, budget })}\n`); expect(value, what).toBeLessThanOrEqual(budget); };

let browser: Browser;
let project: number;
let planned: number;
beforeAll(async () => {
  browser = await launch();
  fs.mkdirSync(path.dirname(NUMBERS), { recursive: true });
  fs.rmSync(NUMBERS, { force: true });
  project = await filledProject(browser, 'SPEED', 10);
  planned = await filledProject(browser, 'SPEEDPLAN', 13);
  sql(`WITH spread AS (UPDATE "Tasks" SET "StartDate" = "DueDate" - 5 WHERE "ProjectId" = ${planned} AND "TaskId" % 2 = 0 RETURNING 1) SELECT count(*) FROM spread`);
}, 60_000);
afterAll(async () => { await browser?.close(); });

const CARDS = 400;
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const WIDE = { viewport: { width: 1440, height: 900 } };
/** A page that knows when the service `asked` answered, and when `most` of `drawn` stood on it. */
const visit = async (address: string, asked: string, drawn: string, most: number, options: BrowserContextOptions): Promise<Page> => {
  const page = await open(browser, 'app-ar', '/health/live', options);
  await page.addInitScript(([service, wanted, least]) => {
    const seen = { long: 0, press: 0, answered: 0, drawn: 0 };
    (window as unknown as { seen: typeof seen }).seen = seen;
    new PerformanceObserver(list => { for (const { duration } of list.getEntries()) seen.long = Math.max(seen.long, duration); }).observe({ type: 'longtask' });
    new PerformanceObserver(list => { for (const { duration } of list.getEntries()) seen.press = Math.max(seen.press, duration); }).observe({ type: 'event', durationThreshold: 16 } as PerformanceObserverInit);
    new PerformanceObserver(list => { for (const entry of list.getEntries() as PerformanceResourceTiming[]) if (!seen.answered && entry.name.endsWith(service)) seen.answered = entry.responseEnd; }).observe({ type: 'resource', buffered: true });
    const look = () => { if (document.querySelectorAll(wanted).length >= least) seen.drawn = performance.now(); else requestAnimationFrame(look); };
    look();
  }, [asked, drawn, most] as const);
  await page.goto(address, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => (window as unknown as { seen: { drawn: number } }).seen.drawn > 0);
  return page;
};
const board = (options: BrowserContextOptions = WIDE) => visit(`/tasks/board?project=${project}&lanes=priority`, '/Tasks/Board/Read', '.lz-kanban [data-card]', CARDS, options);
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: { long: number; press: number; answered: number; drawn: number } }).seen);
const forget = (page: Page) => page.evaluate(() => { Object.assign((window as unknown as { seen: object }).seen, { long: 0, press: 0 }); });

/** The middle of five drags, because the machine also does other work, and one stop of its own is none of the page. */
const longestDrag = async (page: Page, held: string, whileHeld: string): Promise<number> => {
  const longest: number[] = [];
  for (let time = 0; time < 5; time++) {
    /* The first one that lies free: others can be under the names or outside the window. The page scrolls along at its edge, so it is another place each time. */
    const { x, y } = await page.evaluate(selector => {
      for (const one of document.querySelectorAll(selector)) {
        const { left, top, width, height } = one.getBoundingClientRect();
        const middle = { x: left + width / 2, y: top + height / 2 };
        if (one.contains(document.elementFromPoint(middle.x, middle.y))) return middle;
      }
      throw new Error(`nothing in sight: ${selector}`);
    }, held);
    await page.mouse.move(x, y);
    await page.waitForTimeout(200);
    await forget(page);
    await page.mouse.down();
    for (let step = 0; step < 40; step++) await page.mouse.move(x - step * 9, y + (step % 20) * 14);
    /* Otherwise a press that takes nothing would look fast. */
    expect(await page.locator(whileHeld).count(), 'nothing is dragged').toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await page.waitForTimeout(200);
    longest.push((await seen(page)).long);
  }
  return longest.toSorted((a, b) => a - b)[2]!;
};

describe.runIf(isChromium)('the board with 400 cards', () => {
  test('is ready soon after the answer of the server', async () => {
    const page = await board();
    const { answered, drawn } = await seen(page);
    note('Board of 8 columns and 400 cards ready after the answer, ms', drawn - answered, 500);
    await page.context().close();
  }, 60_000);

  test('a card follows the pointer without a stop', async () => {
    const page = await board();
    const card = page.locator('.lz-kanban [data-card] .lz-kanban-title').first();
    const { x, y } = (await card.boundingBox())!;
    /* The middle of five drags, because the machine also does other work, and one stop of its own is none of the board. */
    const longest: number[] = [];
    for (let time = 0; time < 5; time++) {
      await page.mouse.move(x + 30, y + 5);
      await page.waitForTimeout(200);
      await forget(page);
      await page.mouse.down();
      for (let step = 0; step < 40; step++) await page.mouse.move(x + 30 - step * 18, y + 5 + (step % 20) * 14);
      await page.keyboard.press('Escape');
      await page.mouse.up();
      await page.waitForTimeout(200);
      longest.push((await seen(page)).long);
    }
    note('Longest single piece of work while dragging, ms', longest.toSorted((a, b) => a - b)[2]!, 50);
    await page.context().close();
  }, 60_000);

  test('answers a press on a weak phone', async () => {
    const page = await board(PHONE);
    const devtools = await page.context().newCDPSession(page);
    await devtools.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await forget(page);
    await page.locator('.lz-kanban [data-card] [aria-haspopup]').first().tap();
    await page.waitForTimeout(400);
    note('Answer to a press on the menu of a card on a phone, processor four times slower, ms', (await seen(page)).press, 200);
    await page.context().close();
  }, 60_000);

  test('keeps nothing of 50 tasks that were opened and closed', async () => {
    const page = await board();
    const devtools = await page.context().newCDPSession(page);
    const links = page.locator('.lz-kanban .lz-kanban-title a');
    const openAndClose = async (index: number) => {
      await links.nth(index).click();
      await page.locator('dialog[open], [role="dialog"]').first().waitFor();
      await page.waitForLoadState('networkidle');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    };
    const used = async () => { await devtools.send('HeapProfiler.collectGarbage'); return (await devtools.send('Runtime.getHeapUsage')).usedSize / 1024 / 1024; };
    /* The parts of the panel are loaded with the first ones. */
    for (let index = 0; index < 3; index++) await openAndClose(index);
    const before = await used();
    for (let index = 0; index < 50; index++) await openAndClose(index % 40);
    note('Growth of memory after 50 tasks were opened and closed, MB', await used() - before, 10);
    await page.context().close();
  }, 180_000);
});

describe.runIf(isChromium)('520 tasks with dates', () => {
  test('are soon on the timeline after the answer of the server, and a bar follows the pointer', async () => {
    const page = await visit(`/tasks/timeline?project=${planned}`, '/Tasks/Timeline/Read', '.gantt-row [data-bar]', 5, WIDE);
    const { answered, drawn } = await seen(page);
    note('Timeline of 520 tasks ready after the answer, ms', drawn - answered, 500);
    note('Longest single piece of work while a bar is dragged, ms', await longestDrag(page, '[data-bar][data-free]', '.gantt-dragged'), 50);
    await page.context().close();
  }, 60_000);

  test('are dragged on the calendar without a stop', async () => {
    const page = await visit(`/tasks/calendar?who=all&project=${planned}`, '/Tasks/Calendar/Read', '.lz-events [data-event]', 5, WIDE);
    note('Longest single piece of work while a task is dragged on the calendar, ms', await longestDrag(page, '[data-event] .lz-event', '.lz-event-wish'), 50);
    await page.context().close();
  }, 60_000);

  test('answer a press on a weak phone', async () => {
    for (const [name, address, asked, drawn] of [
      ['timeline', '/tasks/timeline?', '/Tasks/Timeline/Read', '.gantt-row .gantt-menu button'],
      ['calendar', '/tasks/calendar?who=all&', '/Tasks/Calendar/Read', '.lz-events .lz-event'],
    ] as const) {
      const page = await visit(`${address}project=${planned}`, asked, drawn, 1, PHONE);
      const devtools = await page.context().newCDPSession(page);
      await devtools.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await forget(page);
      await page.locator(drawn).first().tap();
      await page.waitForTimeout(600);
      note(`Answer to a press on the ${name} on a phone, processor four times slower, ms`, (await seen(page)).press, 200);
      await page.context().close();
    }
  }, 60_000);
});
