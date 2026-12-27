import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* Groups with a heading in Combobox, MultiSelect and ItemList. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { Combobox, Field, LozemaProvider, MultiSelect } from '@lozema/react';
import { ItemList } from '@lozema/react/content';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const at = new URLSearchParams(location.search);
const cities = [
  { value: 'other', text: 'Elsewhere' },
  { value: 'riyadh', text: 'Riyadh', group: 'Saudi Arabia' }, { value: 'cairo', text: 'Cairo', group: 'Egypt' },
  { value: 'jeddah', text: 'Jeddah', group: 'Saudi Arabia' }, { value: 'aswan', text: 'Aswan', group: 'Egypt', disabled: true }, { value: 'luxor', text: 'Luxor', group: 'Egypt' },
].map(({ group, ...one }) => (at.has('plain') ? one : { ...one, group }));
const many = Array.from({ length: 150 }, (_, i) => ({ value: String(i), text: 'Item ' + i, group: 'Group ' + (i % 3) }));
function App() {
  const [city, setCity] = useState(at.get('city'));
  const [all, setAll] = useState([]);
  window.city = city; window.all = all;
  return <>
    <Field label="City"><Combobox items={at.has('many') ? many : cities} value={city} onChange={setCity} /></Field>
    <Field label="Served"><Combobox load={async () => cities} value={null} onChange={setCity} /></Field>
    <Field label="Cities"><MultiSelect all items={cities} value={all} onChange={setAll} /></Field>
    <ItemList label="Orders" items={cities.map(({ value, text, group }) => ({ id: value, title: text, href: '#' + value, group }))} />
  </>;
}
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang}><main><h1>Lists</h1><App /></main></LozemaProvider>);`;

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

async function open(query = '', lang: 'ar' | 'en' = 'en'): Promise<Page> {
  const url = `/groups-${lang}`;
  const sheets = fs.readdirSync(path.join(ROOT, 'src/Lozema.Core/dist')).filter(name => /^lozema-(core|content)\.css$/.test(name)).map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/${name}">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Lists</title><meta name="viewport" content="width=device-width">${sheets}</head><body><div id="app"></div></body></html>`);
  const page = await browser.newPage({ viewport: { width: 800, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('.lz-items').first().waitFor();
  return page;
}
const field = (page: Page, name = 'City') => page.getByRole('combobox', { name, exact: true });
const options = (page: Page) => page.getByRole('option').allTextContents();
const groups = (page: Page) => page.locator('[role="listbox"] > [role="group"]').evaluateAll(all => all.map(one => [one.getAttribute('aria-label'), one.querySelectorAll('[role="option"]').length]));
const active = (page: Page) => page.evaluate(() => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.textContent ?? null);

describe('a list to choose from', () => {
  test('items of a group stand together under its name, which is shown and is no option', async () => {
    const page = await open();
    await field(page).click();
    expect(await groups(page)).toEqual([['Saudi Arabia', 2], ['Egypt', 3]]);
    expect(await options(page)).toEqual(['Elsewhere', 'Riyadh', 'Jeddah', 'Cairo', 'Aswan', 'Luxor']);
    const shown = await page.locator('[role="listbox"] > [role="group"]').first().evaluate(one => ({ text: getComputedStyle(one, '::before').content, gap: one.querySelector('[role="option"]')!.getBoundingClientRect().top - one.getBoundingClientRect().top }));
    expect(shown.text).toContain('Saudi Arabia');
    expect(shown.gap).toBeGreaterThan(14);
    /* A press on the heading does nothing, and the list stays. */
    await page.locator('[role="listbox"] > [role="group"]').first().click({ position: { x: 20, y: 8 } });
    expect(await page.getByRole('listbox').count()).toBe(1);
    expect(await page.evaluate(() => (globalThis as unknown as { city: string | null }).city)).toBeNull();
    await page.close();
  });
  test('the keys go through the groups in the order that is seen, past what cannot be chosen', async () => {
    const page = await open('?city=jeddah');
    await field(page).click();
    expect(await active(page)).toBe('Jeddah');
    const seen: (string | null)[] = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('ArrowDown');
      seen.push(await active(page));
    }
    expect(seen).toEqual(['Cairo', 'Luxor', 'Elsewhere', 'Riyadh']);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    expect(await field(page).inputValue()).toBe('Luxor');
    await page.close();
  });
  test('typing hides a group without a hit, and the best match is ready', async () => {
    const page = await open();
    await field(page).fill('lux');
    expect(await groups(page)).toEqual([['Egypt', 1]]);
    expect(await active(page)).toBe('Luxor');
    await field(page).fill('zzz');
    expect(await page.getByRole('group').count()).toBe(0);
    await page.close();
  });
  test('the answer of a server has groups too', async () => {
    const page = await open();
    await field(page, 'Served').click();
    await page.getByRole('option').first().waitFor();
    expect(await groups(page)).toEqual([['Saudi Arabia', 2], ['Egypt', 3]]);
    await page.close();
  });
  test('a list that is cut off at 100 keeps its groups whole and its number right', async () => {
    const page = await open('?many&city=120');
    await field(page).click();
    expect((await groups(page)).map(([, count]) => count)).toEqual([34, 33, 33]);
    /* The chosen one is not among the first hundred, so none is marked in its place. */
    expect(await active(page)).toBeNull();
    await page.close();
  });
  test('several: the first line chooses all, and a second press takes them back', async () => {
    const page = await open();
    await field(page, 'Cities').click();
    expect((await options(page))[0]).toContain('Select all');
    await page.getByRole('option').first().click();
    expect(await page.evaluate(() => (globalThis as unknown as { all: string[] }).all.toSorted())).toEqual(['cairo', 'jeddah', 'luxor', 'other', 'riyadh']);
    await page.getByRole('option', { name: 'Cairo' }).click();
    expect(await page.evaluate(() => (globalThis as unknown as { all: string[] }).all)).not.toContain('cairo');
    await page.close();
  });
  test('without groups nothing is added', async () => {
    const page = await open('?plain');
    await field(page).click();
    expect(await page.locator('[role="listbox"] > :not([role="option"])').count()).toBe(0);
    expect(await options(page)).toEqual(['Elsewhere', 'Riyadh', 'Cairo', 'Jeddah', 'Aswan', 'Luxor']);
    expect(await page.locator('.lz-items .lz-items').count()).toBe(0);
    await page.close();
  });
});

describe.each(['ar', 'en'] as const)('in %s', lang => {
  test('a list of records reads each heading once, and no rule for assistive technology is broken', async () => {
    const page = await open('', lang);
    const inner = page.getByRole('list', { name: 'Egypt' });
    expect(await inner.getByRole('listitem').allTextContents()).toEqual(['Cairo', 'Aswan', 'Luxor']);
    expect(await page.locator('.lz-items-group > .lz-menu-title').allTextContents()).toEqual(['Saudi Arabia', 'Egypt']);
    expect(await page.locator('.lz-items-group > .lz-menu-title').first().getAttribute('aria-hidden')).toBe('true');
    await field(page).click();
    await page.evaluate(axe);
    expect(await page.evaluate(async () => (await (globalThis as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('main')).violations.map(one => one.id))).toEqual([]);
    await page.close();
  });
});
