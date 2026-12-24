/* Measures how many rows the lists of the component library carry, and prints the table of docs/design-system/grid-limits.md. No check: run it by hand after a change to the lists.
   Run: node build/build.mjs && node tests/budgets/grid-limits.mjs */
import path from 'node:path';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

const TIMES = Number(process.env.TIMES ?? 3);
const CASES = [
  ['server', 'DataGrid', { rows: '200' }], ['server', 'DataGrid', { rows: '10000' }], ['server', 'DataGrid', { rows: '100000' }],
  ['local', 'DataGrid', { rows: '200', data: 'local' }], ['local', 'DataGrid', { rows: '10000', data: 'local' }], ['local', 'DataGrid', { rows: '100000', data: 'local' }],
  ['cards', 'GridCards', { rows: '200' }],
  ['endless', 'LongGrid', {}],
];
const middle = all => all.toSorted((a, b) => a - b)[Math.floor(all.length / 2)];
const [browser, server] = await Promise.all([launch(), serve(path.join(ROOT, 'docs/library/dist/site'))]);

const measure = async (kind, name, values) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const controls = Object.entries(values).map(([key, value]) => `&p.${key}=${encodeURIComponent(JSON.stringify(value))}`).join('');
  await page.goto(`${server.url}/en/stage/${name}.html#language=en${controls}`);
  await page.locator('.slick-row[role] .slick-cell').first().waitFor({ state: 'attached' });
  if (kind === 'cards') await page.locator('.lz-row-cards li').first().waitFor();
  await page.waitForTimeout(400);
  const session = await page.context().newCDPSession(page);
  const result = await page.evaluate(async isTable => {
    const frame = () => new Promise(done => { requestAnimationFrame(done); });
    const changed = async act => {
      const shown = () => document.querySelector('.slick-row[role]')?.textContent;
      const before = shown();
      const start = performance.now();
      act();
      while (shown() === before && performance.now() - start < 10_000) await new Promise(done => { setTimeout(done); });
      await frame();
      return performance.now() - start;
    };
    const table = document.querySelector('.slick-viewport.sg-main.sg-body') ?? document.querySelector('.slick-viewport');
    const box = isTable ? table : [...document.querySelectorAll('.lz-row-cards, .lz-row-cards *')].find(one => one.scrollHeight > one.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(one).overflowY)) ?? table;
    const frames = [];
    await frame();
    let last = performance.now();
    for (let step = 0; step < 90; step += 1) {
      box.scrollTop += 240;
      await frame();
      const now = performance.now();
      frames.push(now - last);
      last = now;
    }
    const elements = document.querySelectorAll('.s-DataGrid *').length;
    box.scrollTop = 0;
    await new Promise(done => { setTimeout(done, 300); });
    const sort = isTable ? await changed(() => document.querySelector('.slick-header-column[data-id="customer"]').click()) : null;
    return { frame: frames.toSorted((a, b) => a - b)[Math.floor(frames.length * 0.95)], longest: Math.max(...frames), sort, elements, canvas: Math.max(...[...document.querySelectorAll('.grid-canvas')].map(one => one.offsetHeight)) };
  }, kind !== 'cards');
  let search = null;
  if (kind !== 'cards') {
    await page.waitForTimeout(300);
    const input = page.getByRole('searchbox');
    await page.evaluate(() => {
      const shown = () => document.querySelector('.slick-row[role]')?.textContent;
      document.querySelector('input[type="search"]').addEventListener('input', () => {
        const [start, before] = [performance.now(), shown()];
        const look = () => { if (shown() === before) setTimeout(look); else requestAnimationFrame(() => { window.took = performance.now() - start; }); };
        look();
      }, { once: true });
    });
    await input.fill('LZ-10150');
    await page.waitForFunction(() => window.took, null, { timeout: 10_000 });
    search = await page.evaluate(() => window.took);
  }
  await session.send('HeapProfiler.enable');
  await session.send('HeapProfiler.collectGarbage');
  const { usedSize } = await session.send('Runtime.getHeapUsage');
  await page.close();
  return { ...result, search, memory: usedSize / 1_048_576 };
};

const results = [];
console.log('| Data | Rows | Sort, ms | Search, ms | Scroll, ms per frame | Longest frame, ms | Elements | Memory, MB |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [kind, name, values] of CASES) {
  const runs = [];
  for (let time = 0; time < TIMES; time += 1) runs.push(await measure(kind, name, values));
  const of = field => (runs[0][field] === null ? null : Math.round(middle(runs.map(run => run[field])) * 10) / 10);
  results.push({ kind, rows: Number(values.rows ?? 100_000), sort: of('sort'), search: of('search'), frame: of('frame'), longest: of('longest'), elements: of('elements'), memory: of('memory') });
  const cells = results.at(-1);
  console.log(`| ${[kind, cells.rows, cells.sort ?? '-', cells.search ?? '-', cells.frame, cells.longest, cells.elements, cells.memory].join(' | ')} |`);
}
await browser.close();
server.close();
