import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { placesInArabic } from '../../docs/theme-editor/places';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { underlines } from '../lib/underlines.mjs';
import { colorPairs, halyRedPairs } from '../tokens/color-pairs';
import { MODES, readTokens } from '../tokens/read-tokens';

/* IM-06.2. A copy of a theme gets new colors, hard pairs are named, and the file that comes out is a theme of its own. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const core = fs.readFileSync(path.join(ROOT, 'src/Lozema.Core/dist/lozema-core.css'), 'utf8').replace(/@font-face\{[^}]*\}/g, '');
const known = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/tokens/known-weak-pairs.json'), 'utf8')) as Record<string, string[]>;
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await launch();
  server = await serve(path.join(ROOT, 'docs/library/dist/site'));
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

const open = async (language: 'ar' | 'en' = 'en', width = 1300): Promise<Page> => {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(`${server.url}/${language}/theme-editor.html`);
  await page.locator('.te-side summary').first().waitFor();
  return page;
};
const token = (page: Page, name: string) => page.locator(`[data-token="${name}"] input[type="text"]`);
const openGroups = (page: Page) => page.locator('.te-side details').evaluateAll(all => { for (const one of all) (one as HTMLDetailsElement).open = true; });
const download = async (page: Page, name: string): Promise<string> => {
  await page.getByRole('tab', { name: 'Export' }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);
  return fs.readFileSync(await file.path(), 'utf8');
};

describe.concurrent('theme editor', () => {
  test('nothing in it is underlined', async () => {
    const page = await open();
    await openGroups(page);
    expect(await underlines(page)).toEqual([]);
    for (const name of ['Contrast', 'Export']) {
      await page.getByRole('tab', { name }).click();
      expect(await underlines(page)).toEqual([]);
    }
    await page.close();
  });

  test('a color that is too weak is named beside its field, in the count and in the table, and undo repairs it', async () => {
    const page = await open();
    await openGroups(page);
    await page.locator('.te-result', { hasText: 'All colors are easy to read.' }).waitFor();
    await token(page, 'text-primary').fill('#cccccc');
    await page.locator('.te-result', { hasText: 'Pairs that are hard to read' }).waitFor();
    expect(await page.locator('[data-token="text-primary"]').textContent()).toContain('Hard to read with: bg-page, bg-surface');
    await page.getByRole('tab', { name: 'Contrast' }).click();
    /* #cccccc on #ffffff is 1.6 */
    expect(await page.locator('tr', { hasText: 'bg-surface' }).filter({ hasText: 'text-primary' }).first().textContent()).toBe('text-primarybg-surfacecard1.604.5Hard to read');
    await page.getByRole('button', { name: 'Undo the color of text-primary' }).click();
    await page.locator('.te-result', { hasText: 'All colors are easy to read.' }).waitFor();
    await page.close();
  });

  test('it finds the same weak pairs as the check of the themes', async () => {
    const page = await open();
    await page.getByRole('tab', { name: 'Contrast' }).click();
    for (const mode of MODES) {
      await page.getByLabel('Start from').selectOption(mode);
      await page.locator(`.te-preview[data-lz-theme="${mode}"]`).waitFor({ state: 'attached' });
      const weak = await page.locator('.te-pairs tr').filter({ hasText: 'Hard to read' }).evaluateAll(rows => rows.map(row => `${row.children[0]!.textContent} on ${row.children[1]!.textContent}`));
      expect([mode, weak]).toEqual([mode, known[mode] ?? []]);
    }
    await page.close();
  });

  test('the exported file makes a new theme and changes no theme of Lozema', async () => {
    const page = await open();
    await page.getByLabel('Start from').selectOption('azure-dark');
    await page.getByText('This theme is locked and does not change.').waitFor();
    await page.getByLabel('Name of the new theme in the code').fill('night-shop');
    await openGroups(page);
    await token(page, 'accent').fill('rgb(255 170 0)');
    const css = await download(page, 'Download CSS');
    const json = JSON.parse(await download(page, 'Download JSON')) as { name: string; basedOn: string; changes: object; colors: Record<string, string> };
    expect(json).toMatchObject({ name: 'night-shop', basedOn: 'azure-dark', changes: { accent: '#ffaa00' } });
    /* What points at the accent follows it. */
    expect(json.colors).toMatchObject({ 'accent': '#ffaa00', 'switch-on': '#ffaa00' });

    const names = [...new Set([...core.matchAll(/--lozema-[a-z0-9-]+(?=:)/g)].map(found => found[0]))];
    const shop = await browser.newPage();
    await shop.setContent(`<style>${core}</style>`);
    const before = await readTokens(shop, names);
    await shop.addStyleTag({ content: css });
    expect(await readTokens(shop, names)).toEqual(before);
    const own = await shop.evaluate(list => {
      const read = () => list.map(name => `${name}: ${getComputedStyle(document.documentElement).getPropertyValue(name).trim()}`);
      document.documentElement.dataset['lzTheme'] = 'azure-dark';
      const base = read();
      document.documentElement.dataset['lzTheme'] = 'night-shop';
      return { changed: read().filter((line, i) => line !== base[i]), scheme: getComputedStyle(document.documentElement).colorScheme };
    }, names);
    expect(own.scheme).toBe('dark');
    expect(own.changed.toSorted()).toEqual(['--lozema-accent: #ffaa00', '--lozema-check-on: #ffaa00', '--lozema-switch-on-hover: #ffaa00', '--lozema-switch-on: #ffaa00']);
    await Promise.all([shop.close(), page.close()]);
  });

  test('a name of a Lozema theme, a name that breaks the file and a wrong color are refused', async () => {
    const page = await open();
    const name = page.getByLabel('Name of the new theme in the code');
    for (const [typed, answer] of [['haly', 'A theme of Lozema has this name'], ['contrast', 'A theme of Lozema has this name'], ['x"]{}', 'Write small letters'], ['', 'Write small letters']] as const) {
      await name.fill(typed);
      await page.locator('.te-side').getByText(answer).waitFor();
      await page.getByRole('tab', { name: 'Export' }).click();
      expect(await page.getByRole('button', { name: 'Download CSS' }).count()).toBe(0);
    }
    await name.fill('my-shop');
    await openGroups(page);
    for (const typed of ['red; } body { display: none', 'var(--lozema-accent)', 'nothing']) {
      await token(page, 'accent').fill(typed);
      await page.locator('[data-token="accent"]').getByText('Write a color such as').waitFor();
    }
    expect(await page.locator('.site-code').textContent()).not.toContain('display');
    await page.close();
  });

  test('the draft is still there after the page was loaded again', async () => {
    const page = await open();
    await openGroups(page);
    await token(page, 'accent').fill('#aa0055');
    await page.getByRole('button', { name: 'Undo the color of accent' }).waitFor();
    await page.reload();
    await openGroups(page);
    expect(await token(page, 'accent').inputValue()).toBe('#aa0055');
    await page.getByRole('button', { name: 'Undo all changes' }).click();
    await page.getByRole('button', { name: 'Undo the color of accent' }).waitFor({ state: 'detached' });
    expect(await token(page, 'accent').inputValue()).toBe('#138296');
    await page.close();
  });
});

/* One after the other: the accessibility check keeps the machine busy, and beside each other they took a minute in Safari. */
describe('theme editor, alone', () => {
  test.each([['ar', 1300], ['ar', 320], ['en', 1300], ['en', 320]] as const)('%s, %i wide: no accessibility fault and no sideways scroll, in each part', async (language, width) => {
    const problems: string[] = [];
    const page = await open(language, width);
    page.on('pageerror', error => problems.push(error.message));
    await openGroups(page);
    await token(page, 'text-primary').fill('#cccccc');
    await page.addScriptTag({ content: axe });
    for (const tab of [0, 1, 2]) {
      await page.getByRole('tab').nth(tab).click();
      const found = await page.evaluate(async () => {
        /* A field that is half under the fixed header would be measured as too small. */
        window.scrollTo(0, 0);
        const { run } = (globalThis as unknown as { axe: { run(c: object, o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
        /* The preview shows the weak color that was just typed. */
        const { violations } = await run({ exclude: ['.te-preview'] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
        return [...violations.map(one => `${one.id}: ${one.nodes.map(node => node.target.join(' ')).slice(0, 3).join(', ')}`), ...(document.documentElement.scrollWidth > window.innerWidth ? ['sideways'] : [])];
      });
      problems.push(...found.map(one => `part ${tab}: ${one}`));
    }
    await page.close();
    expect(problems).toEqual([]);
  }, 60_000);
});

test('every place of a pair has a name in Arabic', () => {
  const places = [...new Set([...colorPairs, ...halyRedPairs].map(pair => pair[3]))];
  expect(places.filter(place => !placesInArabic[place])).toEqual([]);
});
