import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-25. Amounts of currencies with two, three and no decimals below each other: in a table of React, and in the data grid, which is not drawn by React. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { RecordGrid } from './record-grid';
import { LozemaProvider } from '@lozema/react';
import { moneyElement, MoneyText, MoneyTotals, sumByCurrency } from '@lozema/react/money';
import { SimpleTable } from '@lozema/react/simple-table';
import { createRoot } from 'react-dom/client';
const language = document.documentElement.lang;
const digits = new URLSearchParams(location.search).get('digits') ?? 'latn';
const reader = { language, digits };
const rows = [[18250.5, 'EGP'], [412.375, 'KWD'], [96000, 'JPY'], [-75.25, 'SAR'], [1749.5, 'EGP'], [null, 'KWD'], [0.1, 'SAR'], [0.2, 'SAR']].map(([amount, currency], id) => ({ id: String(id), amount, currency }));
window.sums = sumByCurrency(rows);
const first = { id: 'id', title: 'No.', cell: row => row.id };
createRoot(document.getElementById('app')).render(<LozemaProvider language={language} digits={digits}>
  <SimpleTable label="Table" rows={rows} rowId={row => row.id} rowName={row => row.id} columns={[first, { id: 'amount', title: 'Amount', number: true, cell: row => <MoneyText {...row} digits={6} /> }]} totals={{ label: 'Total', cells: { amount: <MoneyTotals amounts={rows} digits={6} /> } }} />
  <RecordGrid label="Grid" rows={rows} columns={[first, { id: 'amount', title: 'Amount', number: true, width: 260, cell: row => moneyElement(row, reader, { digits: 6 }) }]} />
  <p id="alone"><MoneyText amount={18250.5} currency="EGP" /></p>
  <textarea aria-label="Paste" />
</LozemaProvider>);`;

let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
let script: string;
beforeAll(async () => {
  browser = await launch();
  server = await serve(ROOT);
  const built = await build({ stdin: { contents: APP, loader: 'jsx', resolveDir: path.join(ROOT, 'src/Lozema.Bridge') }, bundle: true, write: false, format: 'iife', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } });
  script = built.outputFiles[0]!.text;
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

async function open(lang: 'ar' | 'en', query = ''): Promise<Page> {
  const url = `/money-${lang}`;
  const sheets = ['Core/dist/lozema-core', 'Core/dist/lozema-simple-table', 'Core/dist/lozema-money', 'Bridge/dist/lozema-grid'].map(name => `<link rel="stylesheet" href="/src/Lozema.${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Amounts</title>${sheets}</head><body><main id="app"></main></body></html>`);
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('.slick-row').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Where the last digit before the point ends, for every amount in a part of the page. */
const ends = (page: Page, part: string) => page.locator(`${part} .lz-money`).evaluateAll(all => all.flatMap(one => {
  const text = one.querySelector('bdi > span')!.firstChild!;
  const written = text.textContent!;
  if (!/[\d٠-٩]/.test(written)) return [];
  /* The separator of thousands is a comma, or ٬ among Arabic digits. */
  const point = written.search(/[.٫]/);
  const range = document.createRange();
  range.setStart(text, 0);
  range.setEnd(text, point < 0 ? written.length : point);
  return [range.getBoundingClientRect().right];
}));
const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

describe.each([['ar', ''], ['ar', '?digits=arab'], ['en', '']] as const)('%s %s', (lang, query) => {
  test('the points stand in one line, in the table, its totals and the data grid', async () => {
    const page = await open(lang, query);
    const [table, grid] = [await ends(page, '.lz-table'), await ends(page, '.lz-record-grid')];
    /* Seven amounts and four sums, and seven in the grid. The unknown one has no digit. */
    expect([table.length, grid.length]).toEqual([11, 7]);
    expect(spread(table)).toBeLessThan(0.6);
    expect(spread(grid)).toBeLessThan(0.6);
    /* What keeps the room stays inside the cell. */
    expect(await page.locator('.lz-record-grid .slick-cell:has(.lz-money)').evaluateAll(all => all.filter(one => one.scrollWidth > one.clientWidth).length)).toBe(0);
    await page.close();
  });
});

describe.each(['ar', 'en'] as const)('%s', lang => {
  const name = lang === 'ar' ? 'ج.م' : 'EGP';

  test('one amount is copied as a plain number, several as they are read', async () => {
    const page = await open(lang);
    const copied = async (part: string) => {
      /* Firefox copies from the field for as long as that has the focus. */
      await page.locator(part).first().evaluate(one => { (document.activeElement as HTMLElement).blur(); getSelection()!.selectAllChildren(one); });
      await page.keyboard.press('ControlOrMeta+c');
      await page.locator('textarea').fill('');
      await page.locator('textarea').focus();
      await page.keyboard.press('ControlOrMeta+v');
      return page.locator('textarea').inputValue();
    };
    expect([await copied('.lz-table .lz-money'), await copied('#alone .lz-money')]).toEqual(['18250.50', '18250.50']);
    const all = await copied('.lz-table tbody');
    expect(all).toContain(`18,250.50 ${name}`);
    expect(all).not.toMatch(/333|[\u200E\u200F\u061C\u2066-\u2069]/);
    await page.close();
  });

  test('each currency has a sum of its own', async () => {
    const page = await open(lang);
    expect(await page.evaluate(() => (window as unknown as { sums: unknown }).sums)).toEqual([{ currency: 'EGP', amount: 20_000 }, { currency: 'KWD', amount: 412.375 }, { currency: 'JPY', amount: 96_000 }, { currency: 'SAR', amount: -74.95 }]);
    expect(await page.locator('tfoot .lz-money bdi > span').allTextContents()).toEqual(['20,000.00', '412.375', '96,000', '-74.95']);
    await page.close();
  });

  test('no faults for people who hear the page', async () => {
    const page = await open(lang);
    await page.evaluate(axe);
    expect(await page.evaluate(async () => ((await (globalThis as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run('.lz-table')).violations.map(one => `${one.id}: ${one.nodes.map(node => node.html).join(' ')}`)))).toEqual([]);
    await page.close();
  });
});
