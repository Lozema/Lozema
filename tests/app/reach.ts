import fs from 'node:fs';
import path from 'node:path';
import type { Browser } from 'playwright';
import { expect } from 'vitest';
import { ROOT } from '../lib/source-files.mjs';
import { THEMES } from '../visual/scenes.mjs';
import { open, settled } from './app.ts';
import { findings, narrow, outOfSight, rest, walk } from './barriers.ts';

const SIZES = [[1920, 1080], [1440, 900], [1280, 760], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]] as const;
const PICTURES = path.join(ROOT, 'artifacts/tasks-reach');

/** `REACH=all` checks everything of every page. GitHub has no time for that, so there the pages beside the list and the board get the short round. */
const isLong = process.env['REACH'] === 'all';

/** Opens a page as somebody meets it who uses only the keyboard, a screen reader or a small window, in every theme, and expects nothing in their way. */
export async function reachable(browser: Browser, lang: 'ar' | 'en', name: string, address: string, { leastStops, content, isShort = false }: { leastStops: number; content?: string; isShort?: boolean }): Promise<void> {
  fs.mkdirSync(PICTURES, { recursive: true });
  const page = await open(browser, `app-${lang}`, address);
  const ready = async () => {
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(wanted => !document.querySelector('.host-waiting, .host-late, .lz-skeleton') && (!wanted || document.querySelector(wanted)), content);
    await settled(page);
    await rest(page);
  };
  const short = isShort && !isLong;
  const problems: string[] = [];
  await ready();
  const { stops, faults } = await walk(page, 200);
  problems.push(...faults);
  expect(stops).toBeGreaterThan(leastStops);
  problems.push(...await findings(page));
  /* The browser leaves cards out of sight as they were until somebody scrolls to them, also in the colors of the theme before. Here all of them are measured. */
  const drawAll = () => page.evaluate(() => { const style = new CSSStyleSheet(); style.replaceSync('.lz-kanban-card { content-visibility: visible; }'); document.adoptedStyleSheets.push(style); });
  /* Every size in Arabic. English is longer, which shows on the widest, the usual and the narrowest. */
  for (const [width, height] of SIZES.filter(([wide]) => lang === 'ar' || [1920, 1280, 390, 360].includes(wide))) {
    await page.setViewportSize({ width, height });
    /* The list draws cards instead of a table on a phone, and decides so when it opens. */
    await page.goto(address);
    await ready();
    problems.push(...[...await outOfSight(page), ...(short ? [] : await findings(page))].map(fault => `${width}x${height}: ${fault}`));
    if (!short) await page.screenshot({ path: path.join(PICTURES, `${name}-${lang}-${width}.png`) });
    /* The colors, with one wide and one narrow size, because a phone shows other parts. */
    if (width === 1280 || width === 390) await drawAll();
    if (width === 1280 || (width === 390 && !short)) for (const theme of THEMES) {
      await page.evaluate(own => { document.documentElement.dataset['lzTheme'] = own; }, theme);
      await rest(page);
      problems.push(...(await findings(page, true)).map(fault => `${width}, ${theme}: ${fault}`));
      if (lang === 'ar' && !short) await page.screenshot({ path: path.join(PICTURES, `${name}-${theme}-${width}.png`) });
    }
  }
  problems.push(...await narrow(page));
  expect([...new Set(problems)]).toEqual([]);
  await page.context().close();
}
