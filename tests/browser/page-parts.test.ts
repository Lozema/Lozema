import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-26. A row of items, a dialog for a long step, and a figure that opens its details. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { LozemaProvider } from '@lozema/react';
import { Carousel, FigureTag, WaitDialog } from '@lozema/react/page-parts';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const language = document.documentElement.lang;
const delay = Number(new URLSearchParams(location.search).get('delay') ?? 0);
const items = Array.from({ length: 9 }, (_, i) => ({ id: String(i), content: <article><h3>{'Item ' + (i + 1)}</h3><button>{'Take ' + (i + 1)}</button>{i === 0 ? <input aria-label="Amount" defaultValue="12" /> : null}</article> }));
function Page() {
  const [step, setStep] = useState(null);
  window.wait = next => setStep(next && { ...next, onCancel: next.stops ? () => new Promise((done, fail) => { window.asked = (window.asked ?? 0) + 1; window.stopped = () => { setStep(null); done(); }; window.refused = () => fail(new Error('Too late')); }) : undefined });
  return <LozemaProvider language={language}>
    <button id="start" onClick={() => window.wait({ title: 'Import', stops: true, value: 3, max: 12 })}>Start</button>
    <div id="row"><Carousel label="New" items={items} /></div>
    <div id="two"><Carousel label="Two" most={2} items={items.slice(0, 5)} /></div>
    <FigureTag label="Late" value={1234} tone="danger">{close => <button onClick={close}>Done</button>}</FigureTag>
    <WaitDialog open={step !== null} delay={delay} title={step?.title ?? ''} step={step?.step} value={step?.value} max={step?.max} onCancel={step?.onCancel}>Saved stays saved.</WaitDialog>
  </LozemaProvider>;
}
createRoot(document.getElementById('app')).render(<Page />);`;

let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
let script: string;
beforeAll(async () => {
  browser = await launch();
  server = await serve(ROOT);
  const built = await build({ stdin: { contents: APP, loader: 'jsx', resolveDir: path.join(ROOT, 'src/Lozema.React') }, bundle: true, write: false, format: 'iife', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } });
  script = built.outputFiles[0]!.text;
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

async function open(lang: 'ar' | 'en', width = 1100, query = ''): Promise<Page> {
  const url = `/page-parts-${lang}`;
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Parts</title>${['core', 'page-parts'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('')}</head><body><main id="app"></main></body></html>`);
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  if (query.includes('clock')) await page.clock.install();
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('#row li').first().waitFor();
  return page;
}
/** The numbers of the items that can be reached and stand inside the row. */
const inView = (page: Page, row = '#row') => page.locator(`${row} .lz-slides-track`).evaluate(track => {
  const box = track.getBoundingClientRect();
  return [...track.children].flatMap((one, place) => { const { left, right } = one.getBoundingClientRect(); return !(one as HTMLElement).inert && left >= box.left - 1 && right <= box.right + 1 ? [place + 1] : []; });
});
type Wait = { wait: (step: object | null) => void; asked?: number; stopped: () => void; refused: () => void };

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const [next, back] = lang === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  const w = lang === 'ar' ? { next: 'التالي', back: 'السابق', said: 'من 5 إلى 8 من أصل 9', one: '1 من 9', cancel: 'إلغاء', late: 'Late: \u20681,234\u2069' } : { next: 'Next', back: 'Previous', said: '5 to 8 of 9', one: '1 of 9', cancel: 'Cancel', late: 'Late: \u20681,234\u2069' };

  test('one to four items by the width, and never more than asked for', async ({ expect }) => {
    const page = await open(lang, 1100);
    const counts: number[][] = [];
    for (const width of [1100, 900, 600, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(async () => (await inView(page)).length).toBe({ 1100: 4, 900: 3, 600: 2, 375: 1 }[width]);
      counts.push([(await inView(page)).length, (await inView(page, '#two')).length]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }
    expect(counts).toEqual([[4, 2], [3, 2], [2, 2], [1, 1]]);
    expect(await page.locator('#row output').textContent()).toBe(w.one);
    await page.close();
  });

  test('the buttons go on by what is in view and stop at the end, the arrows by one item', async ({ expect }) => {
    const page = await open(lang);
    const row = page.locator('#row');
    await expect.poll(() => inView(page)).toEqual([1, 2, 3, 4]);
    expect(await row.getByRole('button', { name: w.back }).isDisabled()).toBe(true);
    await row.getByRole('button', { name: w.next }).click();
    await expect.poll(() => inView(page)).toEqual([5, 6, 7, 8]);
    expect(await row.locator('output').textContent()).toBe(w.said);
    await row.getByRole('button', { name: w.next }).click();
    await expect.poll(() => inView(page)).toEqual([6, 7, 8, 9]);
    expect(await row.getByRole('button', { name: w.next }).isDisabled()).toBe(true);
    await row.getByRole('button', { name: 'Take 7' }).focus();
    await page.keyboard.press(back);
    await expect.poll(() => inView(page)).toEqual([5, 6, 7, 8]);
    await page.keyboard.press(next);
    await expect.poll(() => inView(page)).toEqual([6, 7, 8, 9]);
    await page.close();
  });

  test('a field in an item keeps its arrows, and the row never moves by itself', async ({ expect }) => {
    const page = await open(lang, 1100, '?clock');
    await expect.poll(() => inView(page)).toEqual([1, 2, 3, 4]);
    await page.locator('#row').getByLabel('Amount').focus();
    await page.keyboard.press(next);
    /* A minute passes. */
    await page.clock.runFor(60_000);
    expect(await inView(page)).toEqual([1, 2, 3, 4]);
    await page.close();
  });

  test('a long step: how far it is, one cancel while it stops, and the focus goes back', async ({ expect }) => {
    const page = await open(lang);
    await page.locator('#start').click();
    const dialog = page.getByRole('dialog', { name: 'Import' });
    expect([await dialog.locator('progress').getAttribute('value'), await page.evaluate(() => document.activeElement?.textContent)]).toEqual(['25', w.cancel]);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await dialog.locator('[aria-busy="true"]').waitFor();
    expect(await page.evaluate(() => (window as unknown as Wait).asked)).toBe(1);
    await page.evaluate(() => (window as unknown as Wait).refused());
    await dialog.getByText('Too late').waitFor();
    await dialog.getByRole('button', { name: w.cancel }).click();
    await page.evaluate(() => (window as unknown as Wait).stopped());
    await dialog.waitFor({ state: 'detached' });
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('start');
    await page.close();
  });

  test('a step that cannot be stopped offers nothing, and Escape does nothing', async ({ expect }) => {
    const page = await open(lang);
    await page.evaluate(() => (window as unknown as Wait).wait({ title: 'Posting' }));
    const dialog = page.getByRole('dialog', { name: 'Posting' });
    await page.keyboard.press('Escape');
    expect([await dialog.getByRole('button').count(), await dialog.isVisible(), await dialog.locator('.lz-wait-large').count()]).toEqual([0, true, 1]);
    await page.close();
  });

  test('a short step is not seen, but the page is off at once', async ({ expect }) => {
    const page = await open(lang, 1100, '?delay=60000');
    await page.locator('#start').click();
    expect(await page.locator('.lz-wait-box').evaluate(one => [getComputedStyle(one).opacity, one.matches(':modal')])).toEqual(['0', true]);
    await page.close();
  });

  test('the figure is a button that says so, and closes from inside', async ({ expect }) => {
    const page = await open(lang);
    const figure = page.getByRole('button', { name: w.late });
    expect(await figure.getAttribute('aria-haspopup')).toBe('dialog');
    expect((await figure.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    await figure.click();
    await page.getByRole('dialog', { name: 'Late' }).getByRole('button', { name: 'Done' }).click();
    expect([await page.getByRole('dialog').count(), await figure.evaluate(one => one === document.activeElement)]).toEqual([0, true]);
    await page.close();
  });

  test('no faults for people who hear the page', async ({ expect }) => {
    const page = await open(lang);
    await page.evaluate(axe);
    const faults = () => page.evaluate(async () => ((await (globalThis as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run('#app')).violations.map(one => `${one.id}: ${one.nodes.map(node => node.html).join(' ')}`)));
    expect(await faults()).toEqual([]);
    await page.locator('#start').click();
    expect(await faults()).toEqual([]);
    await page.close();
  });
});
