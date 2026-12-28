import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-42: a month of a large team. */
const APP = `
import { LozemaProvider } from '@lozema/react';
import { Scheduler } from '@lozema/react/scheduler';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const rows = Array.from({ length: 50 }, (_, n) => ({ id: 'r' + n, text: 'Person ' + n }));
const day = n => String(n).padStart(2, '0');
const all = Array.from({ length: 1000 }, (_, n) => ({ id: 'e' + n, title: 'Visit ' + n, row: 'r' + n % 50, start: '2026-12-' + day(n * 7 % 28 + 1) + 'T08:00:00Z', end: '2026-12-' + day(n * 7 % 28 + 1 + n % 3) + 'T10:00:00Z' }));
function App() {
  const [events, setEvents] = useState(all);
  return <Scheduler label="Visits" rows={rows} events={events} views={['week', 'month']} view="month" onViewChange={() => {}} date="2026-12-01" onDateChange={() => {}} work={{ from: '08:00', to: '16:00', days: [0, 1, 2, 3, 4] }}
    onChange={({ event, start, end, row }) => setEvents(events.map(one => (one.id === event.id ? { ...one, start, end, row } : one)))} />;
}
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang} dates={{ now: '2026-12-01T12:00:00Z', timeZone: 'UTC' }}><main><h1>Visits</h1><App /></main></LozemaProvider>);`;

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

const styles = ['core', 'planning'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
const open = async (): Promise<Page> => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await page.route('**/scheduler-many', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="ar" dir="rtl"><head><title>Visits</title>${styles}</head><body><div id="app"></div></body></html>` }));
  await page.goto(`${server.url}/scheduler-many`);
  await page.addScriptTag({ content: script });
  await page.locator('[data-event]').first().waitFor();
  return page;
};
/** The third longest time between two frames. Two slow ones of the machine are let through. */
const third = (gaps: number[]) => gaps.toSorted((a, b) => b - a)[2]!;

test('50 rows with 1,000 events in a month scroll without a stop', async () => {
  const page = await open();
  expect(await page.locator('[data-event]').count()).toBe(1000);
  const gaps = await page.evaluate(async () => {
    const box = document.querySelector('.lz-plan-box')!;
    const all: number[] = [];
    let last = performance.now();
    for (let step = 0; step < 60; step++) {
      scrollBy(0, 60);
      box.scrollLeft -= 20;
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      all.push(now - last);
      last = now;
    }
    return { all, moved: [scrollY, -box.scrollLeft] };
  });
  for (const way of gaps.moved) expect(way).toBeGreaterThan(200);
  /* A stop that a person notices is a tenth of a second and more. */
  expect(third(gaps.all)).toBeLessThan(100);
  await page.close();
});

test('an event is pulled across such a month, and lands where it was let go', async () => {
  const page = await open();
  const event = page.locator('[data-event="e0 2026-12-01"]');
  const { x, y, width, height } = (await event.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 3 * width, y + height / 2, { steps: 30 });
  await page.mouse.up();
  await page.locator('[data-event="e0 2026-12-04"]').waitFor();
  await page.close();
});
