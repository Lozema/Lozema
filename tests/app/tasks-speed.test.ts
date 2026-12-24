import fs from 'node:fs';
import path from 'node:path';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { isChromium, launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { open } from './app.ts';
import { filledProject } from './taskData.ts';

/* TM-19.2: the budgets "In the browser" of docs/tasks/performance.md, with 8 columns and 400 cards. Never raise one because it is missed.
   Only Chromium tells its long tasks and its memory. The numbers go to artifacts/tasks-speed.jsonl. */
const NUMBERS = path.join(ROOT, 'artifacts/tasks-speed.jsonl');
const note = (what: string, value: number, budget: number) => { fs.appendFileSync(NUMBERS, `${JSON.stringify({ what, value: Math.round(value * 10) / 10, budget })}\n`); expect(value, what).toBeLessThanOrEqual(budget); };

let browser: Browser;
let project: number;
beforeAll(async () => {
  browser = await launch();
  fs.mkdirSync(path.dirname(NUMBERS), { recursive: true });
  fs.rmSync(NUMBERS, { force: true });
  project = await filledProject(browser, 'SPEED', 10);
}, 60_000);
afterAll(async () => { await browser?.close(); });

const CARDS = 400;
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const board = async (options: BrowserContextOptions = { viewport: { width: 1440, height: 900 } }): Promise<Page> => {
  const page = await open(browser, 'app-ar', '/health/live', options);
  await page.addInitScript(() => {
    const seen = { long: 0, press: 0, answered: 0, drawn: 0 };
    (window as unknown as { seen: typeof seen }).seen = seen;
    new PerformanceObserver(list => { for (const { duration } of list.getEntries()) seen.long = Math.max(seen.long, duration); }).observe({ type: 'longtask' });
    new PerformanceObserver(list => { for (const { duration } of list.getEntries()) seen.press = Math.max(seen.press, duration); }).observe({ type: 'event', durationThreshold: 16 } as PerformanceObserverInit);
    new PerformanceObserver(list => { for (const entry of list.getEntries() as PerformanceResourceTiming[]) if (entry.name.endsWith('/Tasks/Board/Read')) seen.answered = entry.responseEnd; }).observe({ type: 'resource', buffered: true });
    const look = () => { if (document.querySelectorAll('.lz-kanban [data-card]').length >= 400) seen.drawn = performance.now(); else requestAnimationFrame(look); };
    look();
  });
  await page.goto(`/tasks/board?project=${project}&lanes=priority`, { waitUntil: 'networkidle' });
  await page.waitForFunction(most => document.querySelectorAll('.lz-kanban [data-card]').length >= most, CARDS);
  return page;
};
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: { long: number; press: number; answered: number; drawn: number } }).seen);
const forget = (page: Page) => page.evaluate(() => { Object.assign((window as unknown as { seen: object }).seen, { long: 0, press: 0 }); });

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
