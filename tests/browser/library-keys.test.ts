import fs from 'node:fs';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { rest, walk } from '../app/barriers.ts';
import { isChromium, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* DS-17. Every component alone on a page, as the playground shows it: with the keyboard, with wider text and in the high contrast of Windows. */
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
const SITE = path.join(ROOT, 'docs/library/dist/site');
beforeAll(async () => {
  browser = await launch();
  server = await serve(SITE);
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});
const names = fs.readdirSync(path.join(SITE, 'ar/stage')).map(file => file.slice(0, -'.html'.length)).toSorted();
/* A page around the example, a day of another month whose number says it too, and the frame of a picture. Their background says nothing alone. */
const ONLY_LOOK = ['site-stage', 'lz-month-out', 'lz-image-picture'];
/** Every part that a background alone makes visible or shows as chosen. */
const filled = (page: Page) => page.evaluate(only => {
  const isClear = (color: string) => /^rgba\(.*, 0\)$|transparent/.test(color);
  return Object.fromEntries([...document.querySelectorAll<HTMLElement>('body *')].flatMap((element, at) => [null, '::before', '::after'].flatMap(part => {
    const style = getComputedStyle(element, part);
    const isChosen = element.matches('[aria-selected=true], [aria-checked=true], [aria-pressed=true], [aria-current]:not([aria-current=false]), :checked');
    const { width, height } = element.getBoundingClientRect();
    if (part ? ['none', 'normal'].includes(style.content) : !element.checkVisibility() || width < 2 || height < 2 || (element.innerText?.trim() && !isChosen) || only.some(one => element.classList.contains(one))) return [];
    let around = part ? element : element.parentElement;
    while (around && isClear(getComputedStyle(around).backgroundColor)) around = around.parentElement;
    const behind = around ? getComputedStyle(around).backgroundColor : 'rgb(255, 255, 255)';
    const isFilled = style.backgroundImage !== 'none' || (!isClear(style.backgroundColor) && style.backgroundColor !== behind);
    const hasLine = !isChosen && (['Top', 'Right', 'Bottom', 'Left'] as const).some(side => style[`border${side}Style`] !== 'none' && parseFloat(style[`border${side}Width`]) > 0 && !isClear(style[`border${side}Color`]));
    return [[`${at} ${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''}${part ?? ''}`, { isFilled, hasLine }]];
  })));
}, ONLY_LOOK);

const GROUPS = Array.from({ length: 6 }, (_, group) => group);

describe.concurrent.each(['ar', 'en'])('%s', lang => {
  describe.concurrent.each(GROUPS)('components %#', group => {
    test('the keyboard goes through every component: the focus is seen, is not covered and gets out again', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1000, height: 700 } });
      for (const name of names.filter((_, index) => index % GROUPS.length === group)) {
        await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}`);
        await page.locator('.site-stage > *').first().waitFor({ state: 'attached' });
        const reachable = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')].some(one => one.tabIndex >= 0 && one.checkVisibility() && !(one as HTMLButtonElement).disabled));
        const { stops, faults } = await walk(page, 80);
        problems.push(...faults.map(fault => `${name}: ${fault}`));
        if (reachable && !stops) problems.push(`${name}: the keyboard does not get in`);
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);

    test('nothing is cut off with the wider text that a reader may set', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 800 } });
      for (const name of names.filter((_, index) => index % GROUPS.length === group)) {
        await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}`);
        await page.locator('.site-stage > *').first().waitFor({ state: 'attached' });
        const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.site-stage *')].filter(one => {
          const { overflowX, overflowY, textOverflow, clipPath } = getComputedStyle(one);
          return one.checkVisibility() && one.innerText?.trim() && clipPath === 'none' && textOverflow !== 'ellipsis' && ((overflowY === 'hidden' && one.scrollHeight > one.clientHeight + 1) || (overflowX === 'hidden' && one.scrollWidth > one.clientWidth + 1));
        }).map(one => `${one.tagName.toLowerCase()}.${one.className}`));
        const before = await cut();
        /* The values of WCAG 1.4.12. */
        await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-block-end: 2em !important }' });
        await rest(page);
        for (const one of new Set(await cut())) if (!before.includes(one)) problems.push(`${name}: cut off: ${one}`);
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${name}: sideways`);
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);

    /* Only Chromium can pretend it here. */
    test.runIf(isChromium)('what only a background says is still seen in the high contrast of Windows', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1000, height: 700 } });
      for (const name of names.filter((_, index) => index % GROUPS.length === group)) {
        await page.emulateMedia({ forcedColors: 'none' });
        await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}`);
        await page.locator('.site-stage > *').first().waitFor({ state: 'attached' });
        const before = await filled(page);
        await page.emulateMedia({ forcedColors: 'active' });
        const now = await filled(page);
        for (const [part, { isFilled }] of Object.entries(before)) if (isFilled && now[part] && !now[part].isFilled && !now[part].hasLine) problems.push(`${name}: ${part}`);
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);
  });
});
