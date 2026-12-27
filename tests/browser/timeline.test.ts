import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* A long history that the page asks its server for, and a short one from side to side. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { LozemaProvider } from '@lozema/react';
import { Timeline } from '@lozema/react/timeline';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const at = new URLSearchParams(location.search);
const kinds = [{ id: 'state', text: 'State', icon: 'refresh' }, { id: 'price', text: 'Price' }];
const make = (count, every) => Array.from({ length: count }, (_, n) => ({ id: 'e' + n, kind: ['price', 'state', 'gone'][n % 3], text: 'Event ' + n, time: new Date(Date.UTC(2026, 11, 22, 21, 30) - n * every).toISOString() }));
const all = make(Number(at.get('all') ?? 25), Number(at.get('every') ?? 6 * 3600000));
const SIZE = Number(at.get('size') ?? 10);
window.asked = [];
function App() {
  /* As a page does it that keeps the query in its address. */
  const [query, setQuery] = useState(JSON.parse(at.get('query') ?? 'null') ?? { search: '', kinds: [], period: null });
  const [count, setCount] = useState(SIZE);
  const [failed, setFailed] = useState(at.has('failed'));
  const found = all.filter(one => one.text.includes(query.search) && (!query.kinds.length || query.kinds.includes(one.kind)));
  const ask = next => { window.asked.push(next); setQuery(next); setCount(SIZE); const url = new URL(location.href); url.searchParams.set('query', JSON.stringify(next)); history.replaceState(null, '', url); };
  return <Timeline label="History" entries={failed ? [] : found.slice(0, count)} total={found.length} groupBy={at.get('by') ?? undefined} layout={at.has('beside') ? 'horizontal' : undefined} kinds={kinds} level={2}
    query={query} onQuery={at.has('beside') || at.has('plain') ? undefined : ask} onRetry={failed ? () => setFailed(false) : undefined} onMore={count < found.length ? () => setCount(count + SIZE) : undefined} />;
}
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang} dates={{ now: '2026-12-22T12:00:00Z', timeZone: 'Africa/Cairo' }}><main><h1>Order</h1><App /></main></LozemaProvider>);`;

let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
let script: string;
beforeAll(async () => {
  browser = await launch();
  server = await serve(ROOT);
  script = (await build({ stdin: { contents: APP, loader: 'jsx', resolveDir: path.join(ROOT, 'src/Lozema.Bridge') }, bundle: true, write: false, format: 'iife', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } })).outputFiles[0]!.text;
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

const words = {
  ar: { none: 'لا توجد نتائج', nothing: 'لا شيء هنا بعد', clear: 'مسح التصفية', more: 'عرض المزيد', retry: 'إعادة المحاولة', next: 'التالي في الخط الزمني', back: 'السابق في الخط الزمني', other: 'أخرى', day: '22 ديسمبر 2026', month: 'ديسمبر 2026', filters: 'التصفية' },
  en: { none: 'No results', nothing: 'Nothing here yet', clear: 'Clear', more: 'Show more', retry: 'Try again', next: 'On along the timeline', back: 'Back along the timeline', other: 'Other', day: '22 December 2026', month: 'December 2026', filters: 'Filter' },
} as const;

async function open(lang: 'ar' | 'en', query = '', width = 1000): Promise<Page> {
  const url = `/timeline-${lang}`;
  const sheets = ['core', 'content', 'filter-set', 'timeline'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>History</title><meta name="viewport" content="width=device-width">${sheets}</head><body><div id="app"></div></body></html>`);
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('.lz-timeline').waitFor();
  return page;
}
const asked = (page: Page) => page.evaluate(() => (window as unknown as { asked: { search: string; kinds: string[]; period: unknown }[] }).asked);
const entries = (page: Page) => page.locator('[data-lz-entry]').count();
const violations = async (page: Page) => {
  await page.addScriptTag({ content: axe });
  return page.evaluate(async () => (await (window as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('.lz-timeline')).violations.map(one => one.id));
};

describe.concurrent.each(['ar', 'en'] as const)('in %s', lang => {
  const w = words[lang];

  test('entries stand under their day where the company is, with the time', async () => {
    const page = await open(lang);
    /* 21:30 in London is 23:30 in Cairo, still the same day. The entry before it is in the evening too. */
    expect(await page.locator('.lz-timeline h2').first().textContent()).toBe(w.day);
    expect(await page.locator('[data-lz-entry="e0"] time').textContent()).toBe('23:30');
    expect(await violations(page)).toEqual([]);
    await page.close();
  });

  test('groups by month and by kind, with the rest at the end', async () => {
    const [month, kind, none] = await Promise.all([open(lang, '?by=month'), open(lang, '?by=kind'), open(lang, '?by=none')]);
    expect(await month.locator('.lz-timeline h2').allTextContents()).toEqual([w.month]);
    expect(await month.locator('[data-lz-entry="e0"] time').textContent()).toBe('22/12/2026 23:30');
    expect(await kind.locator('.lz-timeline h2').allTextContents()).toEqual(['State', 'Price', w.other]);
    expect(await none.locator('.lz-timeline h2').count()).toBe(0);
    await Promise.all([month, kind, none].map(page => page.close()));
  });

  test('the search asks once, says that nothing was found, and clears with the focus in the field', async ({ expect: own }) => {
    const page = await open(lang);
    const field = page.locator('.lz-find input');
    /* Seven letters without a pause between them, however busy the computer is. */
    await field.focus();
    await page.evaluate(() => { for (const letter of 'nothing') document.execCommand('insertText', false, letter); });
    await page.getByRole('heading', { name: w.none }).waitFor();
    own(await asked(page)).toEqual([{ search: 'nothing', kinds: [], period: null }]);
    own(await page.getByText(w.nothing).count()).toBe(0);
    await page.locator('.lz-empty button').click();
    await own.poll(() => entries(page)).toBe(10);
    own(await field.inputValue()).toBe('');
    own(await field.evaluate(one => one === document.activeElement)).toBe(true);
    await page.close();
  });

  test('kinds and period go to the page as they are, and come back from its address', async ({ expect: own }) => {
    const page = await open(lang);
    await page.locator('.lz-filters').getByRole('combobox').click();
    await page.getByRole('option', { name: 'Price' }).click();
    await own.poll(() => entries(page)).toBe(9);
    await page.keyboard.press('Escape');
    await page.locator('.lz-filter-button').click();
    await page.locator('.lz-popover select, [role="dialog"] select').first().selectOption({ value: 'this-week' });
    await own.poll(async () => (await asked(page)).at(-1)).toEqual({ search: '', kinds: ['price'], period: { kind: 'this', unit: 'week' } });
    /* A period without its number is no period yet: the page hears nothing, and the fields stay. */
    const before = (await asked(page)).length;
    await page.locator('[role="dialog"] select').first().selectOption({ value: 'last' });
    await page.locator('[role="dialog"] input').first().fill('');
    own(await page.locator('[role="dialog"] input').first().inputValue()).toBe('');
    own((await asked(page)).slice(before).every(one => one.period !== null)).toBe(true);
    const again = await open(lang, new URL(page.url()).search);
    own(await entries(again)).toBe(9);
    own(await again.locator('.lz-filter-button').getAttribute('aria-label')).not.toContain(lang === 'ar' ? 'أي تاريخ' : 'Any');
    await Promise.all([page.close(), again.close()]);
  });

  test('more entries come at the end, and the focus stays in the list when the button goes', async ({ expect: own }) => {
    const page = await open(lang);
    const more = page.getByRole('button', { name: w.more });
    await more.click();
    await own.poll(() => entries(page)).toBe(20);
    own(await more.evaluate(one => one === document.activeElement)).toBe(true);
    await more.click();
    await own.poll(() => entries(page)).toBe(25);
    own(await more.count()).toBe(0);
    await own.poll(() => page.evaluate(() => (document.activeElement as HTMLElement).dataset['lzEntry'])).toBe('e20');
    await page.close();
  });

  test('a failed answer can be asked for again', async () => {
    const page = await open(lang, '?failed');
    expect(await page.locator('.lz-empty').count()).toBe(0);
    await page.getByRole('button', { name: w.retry }).click();
    await page.locator('[data-lz-entry="e0"]').waitFor();
    await page.close();
  });

  test('from side to side it starts where reading starts, and moves in whole steps', async ({ expect: own }) => {
    const page = await open(lang, '?beside&all=12&size=12', 1000);
    const track = page.locator('.lz-timeline-beside > ol');
    const edges = () => track.evaluate(box => { const [frame, first] = [box.getBoundingClientRect(), box.firstElementChild!.getBoundingClientRect()]; return { right: Math.round(frame.right - first.right), left: Math.round(first.left - frame.left) }; });
    own((await edges())[lang === 'ar' ? 'right' : 'left']).toBe(0);
    const [back, next] = [page.getByRole('button', { name: w.back }), page.getByRole('button', { name: w.next })];
    own(await back.getAttribute('aria-disabled')).toBe('true');
    own(await violations(page)).toEqual([]);
    const names = () => track.evaluate(box => { const frame = box.getBoundingClientRect(); return [...box.children].filter(one => { const at = one.getBoundingClientRect(); return at.left >= frame.left - 1 && at.right <= frame.right + 1; }).map(one => one.querySelectorAll('p')[1]!.textContent); });
    const seen = new Set(await names());
    for (let press = 0; press < 4; press++) {
      await next.press('Enter');
      await page.evaluate(() => new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
      for (const name of await names()) seen.add(name);
    }
    /* Nothing was passed over. */
    own(seen.size).toBe(12);
    await own.poll(() => next.getAttribute('aria-disabled')).toBe('true');
    /* The button is still there for the focus. */
    own(await next.evaluate(one => one === document.activeElement)).toBe(true);
    await page.close();
  });

  test('on a phone the steps stand below each other, and the filters behind one button', async () => {
    const [steps, bar] = await Promise.all([open(lang, '?beside&all=12&size=12', 360), open(lang, '', 360)]);
    expect([await steps.locator('.lz-timeline-beside').count(), await entries(steps)]).toEqual([0, 12]);
    for (const page of [steps, bar]) expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect(await bar.locator('.lz-filter-button').count()).toBe(0);
    await bar.getByRole('button', { name: w.filters }).click();
    await bar.getByRole('dialog').locator('.lz-filter-button').waitFor();
    await Promise.all([steps.close(), bar.close()]);
  });

  test('more than 50 entries are a list also when they should stand beside each other', async () => {
    const page = await open(lang, '?beside&all=51&size=51');
    expect([await page.locator('.lz-timeline-beside').count(), await entries(page)]).toEqual([0, 51]);
    await page.close();
  });
});

test('ten thousand entries scroll without a stop, and more of them do not draw the old ones again', async () => {
  const page = await open('ar', '?plain&all=10100&size=10000&every=600000');
  expect(await entries(page)).toBe(10_000);
  const longest = await page.evaluate(async () => {
    const gaps: number[] = [];
    let last = performance.now();
    for (let step = 0; step < 40; step++) {
      scrollBy(0, 4000);
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      gaps.push(now - last);
      last = now;
    }
    return gaps.toSorted((a, b) => b - a)[2]!;
  });
  /* A stop that a person notices is a tenth of a second and more. Two slow frames of the machine are let through. */
  expect(longest).toBeLessThan(100);
  await page.locator('[data-lz-entry="e0"]').evaluate(one => { (one as HTMLElement & { mine?: boolean }).mine = true; });
  await page.getByRole('button', { name: 'عرض المزيد' }).click();
  await page.locator('[data-lz-entry="e10099"]').waitFor({ state: 'attached' });
  expect(await page.locator('[data-lz-entry="e0"]').evaluate(one => (one as HTMLElement & { mine?: boolean }).mine)).toBe(true);
  await page.close();
});
