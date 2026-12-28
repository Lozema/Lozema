import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* Charts of one line: in a table of React, and in the data grid, which is not drawn by React. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { RecordGrid } from './record-grid';
import { LozemaProvider } from '@lozema/react';
import { microBullet, microDelta, microElement, microShare, microSteps } from '@lozema/core/microcharts';
import { MicroBullet, MicroDelta, MicroShare, MicroSteps } from '@lozema/react/microcharts';
import { SimpleTable } from '@lozema/react/simple-table';
import { createRoot } from 'react-dom/client';
const language = document.documentElement.lang;
const count = Number(new URLSearchParams(location.search).get('rows') ?? 3);
const plain = location.search.includes('plain');
const names = ['Ordered', 'Shipped', 'Arrived'];
const rows = Array.from({ length: count }, (_, i) => ({ id: i + 1, bullet: { value: 40 + (i * 13) % 60, target: 70, max: 100 }, delta: { value: [0.12, -0.05, 0][i % 3], most: 0.2 }, share: { value: i * 6, of: 24 }, steps: { steps: names.map((name, at) => ({ name, state: at < i % 4 ? 'done' : at > i % 4 ? 'todo' : i % 2 ? 'late' : 'current' })) } }));
const reader = { language };
const draw = { bullet: microBullet, delta: microDelta, share: microShare, steps: microSteps };
const parts = { bullet: MicroBullet, delta: MicroDelta, share: MicroShare, steps: MicroSteps };
const kinds = Object.keys(draw);
const columns = cell => [{ id: 'id', title: 'No.', cell: row => String(row.id) }, ...kinds.map(kind => ({ id: kind, title: kind, cell: row => cell(kind, row) }))];
createRoot(document.getElementById('app')).render(<LozemaProvider language={language}>
  <SimpleTable label="Table" density="compact" rows={rows} rowId={row => String(row.id)} rowName={row => String(row.id)} columns={columns((kind, row) => { const Part = parts[kind]; return plain ? '100' : <Part {...row[kind]} />; })} />
  <RecordGrid label="Grid" rows={rows} {...(count > 10 ? { height: 400 } : {})} columns={columns((kind, row) => plain ? '100' : microElement(draw[kind](row[kind], reader)))} />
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
  const url = `/microcharts-${lang}`;
  const sheets = ['Core/dist/lozema-core', 'Core/dist/lozema-simple-table', 'Core/dist/lozema-microcharts', 'Bridge/dist/lozema-grid'].map(name => `<link rel="stylesheet" href="/src/Lozema.${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-density="compact" data-lz-theme="azure-accessible"><head><title>Charts</title>${sheets}</head><body><main id="app"></main></body></html>`);
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('.slick-row').first().waitFor();
  return page;
}

test.each([
  ['ar', ['40، الهدف 70، أقل من الهدف', 'زيادة 12%، أفضل', '0%، 0 من 24', '0 من 3، الآن: Ordered']],
  ['en', ['40, target 70, below the target', 'up 12%, better', '0%, 0 of 24', '0 of 3, now: Ordered']],
] as const)('each says in words what it shows, the same in both tables, in %s', async (lang, first) => {
  const page = await open(lang);
  const said = (inside: string) => page.locator(`${inside} .lz-micro > svg`).evaluateAll(all => all.map(one => one.getAttribute('aria-label')!));
  const [table, grid] = [await said('.lz-table'), await said('.slick-row')];
  expect(table.slice(0, 4).map(text => text.replaceAll(/[\u061C\u200E\u200F]/g, ''))).toEqual(first);
  expect(grid).toEqual(table);
  /* The third row did not change, and its second step is behind it. */
  expect(table[9]).toBe(lang === 'ar' ? 'بلا تغيير' : 'no change');
  /* The pictures are the same too, whoever made them. */
  const pictures = (inside: string) => page.locator(`${inside} .lz-micro > svg`).evaluateAll(all => all.map(one => [...one.children].map(shape => [shape.tagName, ...[...shape.attributes].map(({ name, value }) => `${name}=${value}`).toSorted()].join(' '))));
  expect(await pictures('.slick-row')).toEqual(await pictures('.lz-table'));
  expect((await pictures('.lz-table')).every(shapes => shapes.length > 0)).toBe(true);
  await page.addScriptTag({ content: axe });
  expect(await page.evaluate(async () => (await (globalThis as unknown as { axe: { run: (where: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('.lz-table')).violations.map(one => one.id))).toEqual([]);
  await page.close();
});

test('a bar starts where reading starts, and more goes along with it', async () => {
  const at = async (lang: 'ar' | 'en') => {
    const page = await open(lang);
    const boxes = await page.locator('.lz-table tbody tr:first-child .lz-micro > svg').evaluateAll(all => all.slice(0, 2).map(svg => { const whole = svg.getBoundingClientRect(); const bar = svg.querySelector('.lz-micro-bar, .lz-micro-good')!.getBoundingClientRect(); return [bar.left - whole.left, whole.right - bar.right].map(size => Math.round(size) + 0); }));
    await page.close();
    return boxes;
  };
  const [ar, en] = [await at('ar'), await at('en')];
  expect(en[0]![0]).toBe(0);
  expect(ar).toEqual(en.map(([left, right]) => [right, left]));
});

test('they keep the height of a compact row', async () => {
  const heights = async (query: string) => {
    const page = await open('ar', query);
    const found = await page.evaluate(() => ['.lz-table tbody tr', '.slick-row'].map(row => [...document.querySelectorAll<HTMLElement>(row)].map(one => one.offsetHeight)));
    /* Nothing is cut off in a cell of the grid. */
    expect(await page.locator('.slick-cell').evaluateAll(all => all.filter(one => one.scrollHeight > one.clientHeight + 1).length)).toBe(0);
    await page.close();
    return found;
  };
  expect(await heights('')).toEqual(await heights('?plain'));
});

test('a hundred rows with four charts each scroll as fast as rows with numbers', async () => {
  const time = async (query: string) => {
    const page = await open('ar', query);
    const spent = await page.evaluate(async () => {
      const view = [...document.querySelectorAll<HTMLElement>('.slick-viewport')].find(one => one.scrollHeight > one.clientHeight)!;
      const frame = () => new Promise(done => { requestAnimationFrame(done); });
      const all: number[] = [];
      for (let step = 1; step <= 60; step++) {
        const start = performance.now();
        view.scrollTop = step * 40;
        void view.offsetHeight;
        await frame();
        all.push(performance.now() - start);
      }
      return all.toSorted((a, b) => a - b)[Math.floor(all.length * 0.9)]!;
    });
    await page.close();
    return spent;
  };
  /* In turns, and the best of three: what else runs on the machine makes a round slower, never faster. */
  const [plains, all]: [number[], number[]] = [[], []];
  for (let round = 0; round < 3; round++) {
    plains.push(await time('?rows=100&plain'));
    all.push(await time('?rows=100'));
  }
  const [plain, charts] = [Math.min(...plains), Math.min(...all)];
  /* One frame more at the most. The clock of Safari counts whole milliseconds, so a frame is 17 of them. */
  expect(charts).toBeLessThanOrEqual(plain + 17);
});

test('more than ten steps are refused', async () => {
  const { microSteps } = await import('../../src/Lozema.Core/components/microcharts/microcharts');
  expect(() => microSteps({ steps: Array.from({ length: 11 }, (_, at) => ({ name: String(at), state: 'todo' as const })) }, { language: 'en' })).toThrow('at most 10 steps, not 11');
});
