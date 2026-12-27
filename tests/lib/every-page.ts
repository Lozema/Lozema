import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { parts } from '../../docs/library/site/catalog.mjs';
import { engine, launch } from './browser.mjs';
import { pageChecks } from './library-matrix.mjs';
import { pageFaults } from './library-page.mjs';
import { serve } from './serve.mjs';
import { ROOT } from './source-files.mjs';
import { underlines } from './underlines.mjs';

const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

interface Page {
  name: string;
  covers: string[];
  adds: string[];
  ids: string[];
  properties: { name: string; documented: { ar: boolean; en: boolean } }[];
  events: Page['properties'];
  variants: string[];
  states: string[];
  shows: string[];
  seen: { id: string; where: string; scene: boolean; isWide?: boolean }[];
  frame: boolean;
  framework: boolean;
  sections: Record<'ar' | 'en', string[]>;
  omitted: string[];
}
let read: Page[] | undefined;
export const pages = () => (read ??= (JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/library/dist/site/pages.json'), 'utf8')) as { pages: Page[] }).pages);

/** The copies of an example, one in each theme. An example may have a part with a theme of its own inside, which is no copy. */
const COPIES = '.site-themes [data-lz-theme]:not(.site-themes [data-lz-theme] *)';

const SITE = path.join(ROOT, 'docs/library/dist/site');
/** Every page of the site: the components, the lists, the theme editor and the guides. */
const namesOf = (lang: string) => fs.readdirSync(path.join(SITE, lang), { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.html') && !file.startsWith('stage')).map(file => file.slice(0, -'.html'.length)).toSorted();
const shown = new Set(parts.map(part => part.name));
const isList = (name: string) => !shown.has(name);
export const exists = (address: string) => fs.existsSync(path.join(SITE, address));

/* The pages are many by now. In groups they are opened beside each other, each small enough to end in time on a slow machine. */
/* The examples of the camera show a film that the page draws itself. The WebKit of the tests never begins to play one, not even on an empty page (looked at with version 26.6).
   There the camera must be asked for and its window open; that it reads is seen in the other two. */
const WITHOUT_FILM: Record<string, string | undefined> = { 'BarcodeInput scanning': '.lz-scanner[data-state=asking]', 'BarcodeInput scanned': '.lz-scanner[data-state=asking]' };
const GROUPS = Array.from({ length: 24 }, (_, group) => group);
/* Four pages with every theme take the engine of Safari a minute and more, eight took it up to three. */
const PAGES = Array.from({ length: 48 }, (_, group) => group);

/** Opens every page of the library in one language. Each language has a file of its own, so that both run at once and the parts of a run take about as long as each other. */
export const checkEveryPage = (lang: 'ar' | 'en') => {
  let browser: Browser;
  let server: Awaited<ReturnType<typeof serve>>;
  beforeAll(async () => {
    browser = await launch();
    server = await serve(SITE);
  });
  afterAll(async () => {
    await browser?.close();
    server?.close();
  });

  describe.concurrent.each(PAGES)('pages %#', group => {
    test('every page shows its example in every theme and has no accessibility fault', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      let at = '';
      page.on('pageerror', error => problems.push(`${at}: ${error.message}`));
      page.on('console', message => { /* 2152398850 is a load that Firefox ends itself, because the test has gone to the next page. A file that is missing is found below. */
        if (message.type() === 'error' && !/download failed.*status=2152398850/.test(message.text())) problems.push(`${at}: console: ${message.text().slice(0, 200)}`);
      });
      page.on('response', response => { if (response.status() >= 400) problems.push(`${at}: ${response.url()} is missing`); });
      for (const name of namesOf(lang).filter((_, index) => index % PAGES.length === group)) {
        at = name;
        await page.setViewportSize({ width: 1300, height: 800 });
        await page.goto(`${server.url}/${lang}/${name}.html`);
        await page.locator(isList(name) ? '#main h1' : '.site-live > *, .site-live-frame').first().waitFor({ state: 'attached' });
        await page.addScriptTag({ content: axe });
        /* Some parts watch their own width and draw anew with the next frame. A look before that sees the new window with the old parts. */
        const look = () => page.evaluate(async () => {
          for (let frame = 0; frame < 2; frame++) await new Promise(resolve => { requestAnimationFrame(resolve); });
          await new Promise(resolve => { setTimeout(resolve); });
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        const found = await page.evaluate(async () => {
          const { run } = (globalThis as unknown as { axe: { run(c: object, o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
          const { violations } = await run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
          return violations.map(one => `${one.id}: ${one.nodes.map(node => node.target.join(' ')).join(', ')}`);
        });
        found.push(...(await pageFaults(page, lang, exists)));
        found.push(...(await underlines(page)).map(one => `underlined: ${one}`));
        for (const width of pageChecks.widths) {
          await page.setViewportSize({ width, height: 800 });
          if (await look()) found.push(`sideways at ${width}`);
        }
        /* A theme changes a few sizes too, such as that of small text. The narrowest screen shows it first. */
        await page.setViewportSize({ width: Math.min(...pageChecks.widths), height: 800 });
        for (const theme of [...pageChecks.themes, 'contrast']) {
          await page.evaluate(one => { document.documentElement.dataset.lzTheme = one; }, theme);
          if (await look()) found.push(`sideways in ${theme}`);
        }
        if (!isList(name)) {
          /* What pages.json says stands on the page. */
          const drawn = await page.evaluate(() => ({ sections: [...document.querySelectorAll('.site-page > div > section > h2')].map(one => one.id), looks: document.querySelectorAll('.site-looks > figure').length, shows: [...document.querySelectorAll('.site-live [data-shows], .site-looks [data-shows]')].flatMap(one => (one as HTMLElement).dataset.shows!.split(' ')) }));
          const said = pages().find(one => one.name === name)!;
          if (JSON.stringify(drawn.sections) !== JSON.stringify(said.sections[lang])) found.push(`sections: ${drawn.sections.join(' ')}`);
          /* The values that states.mjs names are looked for with the states. */
          const elsewhere = said.seen.map(({ id }) => id.split('=')).filter(([, value]) => value);
          const wanted = said.states.length + said.variants.filter(one => !elsewhere.some(([prop, value]) => (value === '*' ? one.startsWith(`${prop}=`) : one === `${prop}="${value}"`))).length;
          if (drawn.looks !== wanted) found.push(`shows ${drawn.looks} variants and states, not ${wanted}`);
          /* A frame has its marks in a document of its own. */
          if (!said.frame && !said.framework && JSON.stringify([...new Set(drawn.shows)].toSorted()) !== JSON.stringify(said.shows.filter(id => !said.seen.some(one => one.id === id && !drawn.shows.includes(id))).toSorted())) found.push(`shows the states ${drawn.shows.join(' ')}, not ${said.shows.join(' ')}`);
          const inThemes = await page.locator(COPIES).evaluateAll(all => all.map(one => (one as HTMLElement).dataset.lzTheme!));
          if (!said.frame && !said.framework && inThemes.toSorted().join() !== [...pageChecks.themes, 'contrast'].toSorted().join()) found.push(`themes: ${inThemes.join(', ')}`);
          const counts = await page.evaluate(copies => [document.querySelectorAll(copies).length, [...document.querySelectorAll(copies)].every(one => one.childElementCount > 0), document.querySelector('.site-code')!.textContent!.length > 20, document.querySelectorAll('[aria-labelledby="tests"] li').length > 0], COPIES);
          /* A whole page is not copied into seven themes; its playground has them. */
          if (said.frame || said.framework) counts.splice(0, 2, 7, true);
          if (JSON.stringify(counts) !== '[7,true,true,true]') found.push(`parts of the page: ${JSON.stringify(counts)}`);
        }
        problems.push(...found.map(one => `${name}: ${one}`));
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);
  });

  describe.concurrent.each(GROUPS)('states %#', group => {
    test('every state that a page claims can be seen, alone and with what a person does to reach it', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1100, height: 800 } });
      let at = '';
      page.on('pageerror', error => problems.push(`${at}: ${error.message}`));
      const all = pages().flatMap(({ name, seen }) => seen.map(one => ({ ...one, name }))).filter((_, index) => index % GROUPS.length === group);
      expect(all.length).toBeGreaterThan(5);
      for (const { name, id, where: place, scene, isWide } of all) {
        const where = engine === 'webkit' ? WITHOUT_FILM[`${name} ${id}`] ?? place : place;
        at = `${name} ${id}`;
        await page.setViewportSize({ width: isWide ? 1280 : 1100, height: 800 });
        /* The same page with another hash would not be loaded again. */
        await page.goto('about:blank');
        await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}&scene=${scene ? id : 'all'}`);
        await page.locator(where).filter({ visible: true }).first().waitFor({ timeout: 10_000 }).catch(() => problems.push(`${at} is not to be seen: ${where}`));
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);
  });

  describe.concurrent.each(GROUPS)('playgrounds %#', group => {
    test('every example can be drawn in every state, with long words and without records', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 800 } });
      let at = '';
      page.on('pageerror', error => problems.push(`${at}: ${error.message}`));
      for (const { name } of parts.filter((_, index) => index % GROUPS.length === group)) {
        at = name;
        await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}`);
        await page.locator('.site-stage > *').first().waitFor({ state: 'attached' });
        for (const words of ['state=hover', 'state=focus', 'state=pressed', 'state=disabled', 'state=busy', 'state=readOnly', 'state=error', 'content=long', 'content=mixed', 'content=empty', 'density=touch&theme=contrast']) {
          at = `${name} ${words}`;
          await page.evaluate(address => {
            location.hash = address;
            return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          }, `language=${lang}&${words}`);
          const { stages, isWide } = await page.evaluate(() => ({ stages: document.querySelectorAll('.site-stage').length, isWide: document.documentElement.scrollWidth > innerWidth }));
          if (stages !== 1) problems.push(`${at}: nothing is drawn any more`);
          if (isWide) problems.push(`${at}: sideways at 390`);
        }
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);
  });
};
