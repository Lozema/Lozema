import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { isChromium, launch } from '../lib/browser.mjs';
import { LANGUAGES } from './app.ts';
import { reachable } from './reach.ts';
import { filledProject } from './taskData.ts';

/* TM-19.3: the list and the board with many tasks in them, as somebody meets them who uses only the keyboard, a screen reader or a small
   window, in every theme. `every-page.test.ts` looks at the same pages with what happens to be there. */
const PAGES = [['list', '/tasks/all?'], ['groups', '/tasks/all?group=status&'], ['board', '/tasks/board?'], ['lanes', '/tasks/board?lanes=priority&']] as const;

let browser: Browser;
let project: number;
beforeAll(async () => {
  browser = await launch();
  project = await filledProject(browser, 'REACH', 2);
}, 60_000);
afterAll(async () => { await browser?.close(); });

describe.runIf(isChromium).each(LANGUAGES)('%s', lang => {
  test.each(PAGES)('%s', async (name, address) => { await reachable(browser, lang, name, `${address}project=${project}`, { leastStops: 20, content: '.slick-row, [data-card]' }); }, 240_000);
});
