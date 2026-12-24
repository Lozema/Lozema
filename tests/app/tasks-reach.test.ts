import fs from 'node:fs';
import path from 'node:path';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { isChromium, launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { THEMES } from '../visual/scenes.mjs';
import { LANGUAGES, open } from './app.ts';
import { findings, narrow, outOfSight, rest, walk } from './barriers.ts';
import { filledProject } from './taskData.ts';

/* TM-19.3: the list and the board with many tasks in them, as somebody meets them who uses only the keyboard, a screen reader or a small
   window, in every theme. `every-page.test.ts` looks at the same pages with what happens to be there. */
const SIZES = [[1920, 1080], [1440, 900], [1280, 760], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]] as const;
const PICTURES = path.join(ROOT, 'artifacts/tasks-reach');
const PAGES = [['list', '/tasks/all?'], ['groups', '/tasks/all?group=status&'], ['board', '/tasks/board?'], ['lanes', '/tasks/board?lanes=priority&']] as const;

let browser: Browser;
let project: number;
beforeAll(async () => {
  browser = await launch();
  fs.mkdirSync(PICTURES, { recursive: true });
  project = await filledProject(browser, 'REACH', 2);
}, 60_000);
afterAll(async () => { await browser?.close(); });

describe.runIf(isChromium).each(LANGUAGES)('%s', lang => {
  test.each(PAGES)('%s', async (name, address) => {
    const page = await open(browser, `app-${lang}`, `${address}project=${project}`);
    const ready = async () => {
      await page.waitForLoadState('networkidle');
      await page.waitForFunction(() => !document.querySelector('.host-waiting, .host-late') && document.querySelector('.slick-row, [data-card]'));
      await rest(page);
    };
    const problems: string[] = [];
    await ready();
    const { stops, faults } = await walk(page, 200);
    problems.push(...faults);
    expect(stops).toBeGreaterThan(20);
    problems.push(...await findings(page));
    /* The browser leaves cards out of sight as they were until somebody scrolls to them, also in the colors of the theme before. Here all of them are measured. */
    const drawAll = () => page.evaluate(() => { const style = new CSSStyleSheet(); style.replaceSync('.lz-kanban-card { content-visibility: visible; }'); document.adoptedStyleSheets.push(style); });
    /* Every size in Arabic. English is longer, which shows on the widest, the usual and the narrowest. */
    for (const [width, height] of SIZES.filter(([wide]) => lang === 'ar' || [1920, 1280, 390, 360].includes(wide))) {
      await page.setViewportSize({ width, height });
      /* The list draws cards instead of a table on a phone, and decides so when it opens. */
      await page.goto(`${address}project=${project}`);
      await ready();
      problems.push(...[...await outOfSight(page), ...await findings(page)].map(fault => `${width}x${height}: ${fault}`));
      await page.screenshot({ path: path.join(PICTURES, `${name}-${lang}-${width}.png`) });
      /* The colors, with one wide and one narrow size, because a phone shows other parts. */
      if (width === 1280 || width === 390) await drawAll();
      if (width === 1280 || width === 390) for (const theme of THEMES) {
        await page.evaluate(own => { document.documentElement.dataset['lzTheme'] = own; }, theme);
        await rest(page);
        problems.push(...(await findings(page, true)).map(fault => `${width}, ${theme}: ${fault}`));
        if (lang === 'ar') await page.screenshot({ path: path.join(PICTURES, `${name}-${theme}-${width}.png`) });
      }
    }
    problems.push(...await narrow(page));
    expect([...new Set(problems)]).toEqual([]);
    await page.context().close();
  }, 240_000);
});
