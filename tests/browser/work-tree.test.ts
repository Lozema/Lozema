import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* The tree that people change: each move by mouse, finger, keyboard and menu, a server that refuses, choosing, and thousands of nodes. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { LozemaProvider } from '@lozema/react';
import { moveNode, withBelow, WorkTree } from '@lozema/react/work-tree';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const query = new URLSearchParams(location.search);
const many = Array.from({ length: 100 }, (_, branch) => ({ id: 'b' + branch, text: 'Branch ' + branch, nodes: Array.from({ length: 99 }, (_, at) => ({ id: 'b' + branch + '-' + at, text: 'Leaf ' + branch + ' ' + at })) }));
const few = [
  { id: 'furniture', text: 'Furniture', nodes: [{ id: 'chairs', text: 'Chairs' }, { id: 'desks', text: 'Desks' }] },
  { id: 'lamps', text: 'Lamps', nodes: [{ id: 'floor', text: 'Floor lamps' }] },
  { id: 'cities', text: 'Cities', more: true, someChosen: true },
  { id: 'locked', text: 'Locked' },
];
window.moves = [];
function App() {
  const [nodes, setNodes] = useState(query.has('many') ? many : few);
  const [chosen, setChosen] = useState([]);
  window.tree = nodes; window.chosen = chosen;
  const move = async made => {
    window.moves.push(made);
    const before = nodes;
    setNodes(now => moveNode(now, made));
    await new Promise(done => setTimeout(done, 20));
    if (query.has('fail')) { setNodes(before); throw new Error('Failed to fetch'); }
    if (query.has('refuse')) { setNodes(before); return 'Somebody else moved it.'; }
  };
  const load = async node => { setNodes(now => withBelow(now, node.id, [{ id: 'riyadh', text: 'Riyadh' }, { id: 'jeddah', text: 'Jeddah' }])); };
  return <div>
    <WorkTree height={query.has('many') ? 400 : undefined} label="Tree" nodes={nodes} onMove={move} onLoad={load} canMove={node => node.id !== 'locked'} canMoveTo={(node, parent) => parent?.id !== 'locked'}
      {...(query.has('choose') ? { chosen, onChosen: setChosen, chooses: query.get('choose') } : {})} />
  </div>;
}
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang}><App /></LozemaProvider>);`;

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

interface Node { id: string; nodes?: Node[] }
const drawn = (nodes: Node[]): string => nodes.map(node => (node.nodes ? `${node.id}(${drawn(node.nodes)})` : node.id)).join(' ');
const tree = async (page: Page) => drawn(await page.evaluate(() => (window as unknown as { tree: Node[] }).tree));
const chosen = (page: Page) => page.evaluate(() => (window as unknown as { chosen: string[] }).chosen);
const row = (page: Page, id: string) => page.locator(`[data-id="${id}"]`);
const focused = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).dataset['id'] ?? null);
const hasFocus = (page: Page, id: string) => page.waitForFunction(wanted => (document.activeElement as HTMLElement).dataset['id'] === wanted, id);
const START = 'furniture(chairs desks) lamps(floor) cities locked';

async function open(lang: 'ar' | 'en', query = '', settings: Parameters<Browser['newPage']>[0] = {}): Promise<Page> {
  const url = `/work-tree-${lang}`;
  const sheets = ['core', 'advanced-data', 'work-tree'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Tree</title><meta name="viewport" content="width=device-width">${sheets}</head><body><main id="app"></main></body></html>`);
  const page = await browser.newPage({ viewport: { width: 600, height: 700 }, ...settings });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.getByRole('treeitem').first().waitFor();
  if (!query.includes('many')) await page.locator('.lz-work-bar .lz-btn').first().click();
  return page;
}
const is = async (page: Page, wanted: string) => {
  await page.waitForFunction(() => !document.querySelector('[role="treeitem"][aria-busy]'));
  expect(await tree(page)).toBe(wanted);
};
/* Firefox tells the page about the pointer a moment after the test has moved it. */
const shows = (at: Locator, name: string, value: string) => at.and(at.page().locator(`[${name}="${value}"]`)).waitFor();
async function drag(page: Page, from: string, to: string, part: number) {
  const [start, end] = [(await row(page, from).boundingBox())!, (await row(page, to).boundingBox())!];
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2 + 12, { steps: 3 });
  /* In one step: on a busy machine the pointer could rest on a closed branch on its way, and that would open and push the others down. */
  await page.mouse.move(end.x + end.width / 2, end.y + end.height * part);
}

describe.concurrent.each(['ar', 'en'] as const)('in %s', lang => {
  const [forward, back] = lang === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

  test('the mouse moves a node before, into and after others, and shows where', async () => {
    const page = await open(lang);
    await drag(page, 'desks', 'chairs', 0.1);
    await shows(row(page, 'chairs'), 'data-over', 'before');
    await page.mouse.up();
    await is(page, 'furniture(desks chairs) lamps(floor) cities locked');
    await drag(page, 'chairs', 'floor', 0.5);
    await shows(row(page, 'floor'), 'data-over', 'inside');
    await page.mouse.up();
    await is(page, 'furniture(desks) lamps(floor(chairs)) cities locked');
    /* Below an open branch means its first place. */
    await drag(page, 'desks', 'lamps', 0.9);
    await page.mouse.up();
    await is(page, 'furniture() lamps(desks floor(chairs)) cities locked');
    await page.close();
  });

  test('nothing lands in itself, below itself or where it may not go, and Escape gives up', async () => {
    const page = await open(lang);
    await drag(page, 'furniture', 'desks', 0.5);
    await shows(row(page, 'desks'), 'aria-disabled', 'true');
    await page.mouse.up();
    await drag(page, 'desks', 'locked', 0.5);
    await shows(row(page, 'locked'), 'aria-disabled', 'true');
    await page.mouse.up();
    await drag(page, 'locked', 'desks', 0.5);
    await page.mouse.up();
    await drag(page, 'desks', 'lamps', 0.5);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await is(page, START);
    expect(await page.evaluate(() => (window as unknown as { moves: unknown[] }).moves)).toEqual([]);
    expect(await page.locator('.lz-work-ghost').count()).toBe(0);
    await page.close();
  });

  test('the keyboard does each move, and the focus goes along', async () => {
    const page = await open(lang);
    await row(page, 'desks').focus();
    await page.keyboard.press('Alt+ArrowUp');
    await is(page, 'furniture(desks chairs) lamps(floor) cities locked');
    await hasFocus(page, 'desks');
    await page.keyboard.press('Alt+ArrowDown');
    await is(page, START);
    await page.keyboard.press(`Alt+${forward}`);
    await is(page, 'furniture(chairs(desks)) lamps(floor) cities locked');
    await hasFocus(page, 'desks');
    await page.keyboard.press(`Alt+${back}`);
    await page.waitForFunction(() => !document.querySelector('[aria-busy]'));
    await page.keyboard.press(`Alt+${back}`);
    await is(page, 'furniture(chairs()) desks lamps(floor) cities locked');
    await hasFocus(page, 'desks');
    /* One that may not move stays, and the page is not left. */
    await row(page, 'locked').focus();
    await page.keyboard.press('Alt+ArrowUp');
    await is(page, 'furniture(chairs()) desks lamps(floor) cities locked');
    await page.close();
  });

  test('the menu moves a node far away, also into a branch that is not loaded', async () => {
    const page = await open(lang);
    await row(page, 'chairs').getByRole('button').click();
    await page.getByRole('menuitem', { name: lang === 'ar' ? 'نقل إلى مكان آخر…' : 'Move somewhere else…' }).click();
    await shows(row(page, 'locked'), 'aria-disabled', 'true');
    await row(page, 'cities').click();
    await row(page, 'riyadh').waitFor();
    await is(page, 'furniture(desks) lamps(floor) cities(riyadh jeddah) locked');
    expect(await page.evaluate(() => (window as unknown as { moves: { to: unknown }[] }).moves.at(-1)!.to)).toEqual({ parent: 'cities', index: null });
    await row(page, 'floor').getByRole('button').click();
    await page.getByRole('menuitem', { name: lang === 'ar' ? 'نقل إلى مكان آخر…' : 'Move somewhere else…' }).click();
    await page.getByRole('button', { name: lang === 'ar' ? 'إلى المستوى الأول' : 'To the top level' }).click();
    await is(page, 'furniture(desks) lamps() cities(riyadh jeddah) locked floor');
    await page.close();
  });

  test('what the server refuses goes back and says why, without the words of the browser', async () => {
    const page = await open(lang, '?refuse');
    await row(page, 'desks').focus();
    await page.keyboard.press('Alt+ArrowUp');
    await page.locator('.lz-callout').getByText('Somebody else moved it.').waitFor();
    await is(page, START);
    await hasFocus(page, 'desks');
    await page.close();
    const other = await open(lang, '?fail');
    await row(other, 'desks').focus();
    await other.keyboard.press('Alt+ArrowUp');
    await other.locator('.lz-callout').waitFor();
    expect(await other.locator('.lz-callout').innerText()).not.toContain('Failed');
    await is(other, START);
    await other.close();
  });

  test('several are chosen with the state of their branch, by press and by the space bar', async () => {
    const page = await open(lang, '?choose=below');
    const checked = (id: string) => row(page, id).getAttribute('aria-checked');
    expect(await checked('cities')).toBe('mixed');
    await row(page, 'chairs').click();
    expect([await checked('chairs'), await checked('furniture'), await checked('desks')]).toEqual(['true', 'mixed', 'false']);
    await row(page, 'furniture').locator('.lz-work-box').click();
    expect(await chosen(page)).toEqual(['furniture']);
    await row(page, 'desks').focus();
    await page.keyboard.press('Space');
    expect(await chosen(page)).toEqual(['chairs']);
    /* What is loaded later belongs to its chosen branch. */
    await row(page, 'cities').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press(forward);
    await row(page, 'jeddah').waitFor();
    expect(await checked('jeddah')).toBe('true');
    await page.addScriptTag({ content: axe });
    expect(await page.evaluate(async () => (await (globalThis as unknown as { axe: { run: (where: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('main')).violations.map(one => one.id))).toEqual([]);
    await page.close();
    const ones = await open(lang, '?choose=one');
    await row(ones, 'chairs').click();
    expect(await row(ones, 'furniture').getAttribute('aria-checked')).toBe('false');
    expect(await row(ones, 'furniture').locator('.lz-work-some').innerText()).not.toBe('');
    await ones.close();
  });
});

test('ten thousand open nodes: only those in view are drawn, each key finds its row, and scrolling stays quick', async () => {
  const page = await open('en', '?many');
  await page.locator('.lz-work-bar .lz-btn').first().click();
  await page.waitForFunction(() => document.querySelector('[role="tree"]')!.scrollHeight > 100_000);
  expect(await page.getByRole('treeitem').count()).toBeLessThan(80);
  await row(page, 'b0').focus();
  await page.keyboard.press('End');
  await page.waitForFunction(() => (document.activeElement as HTMLElement).dataset['id'] === 'b99-98');
  expect(await row(page, 'b99-98').getAttribute('aria-setsize')).toBe('99');
  await page.keyboard.press('ArrowUp');
  expect(await focused(page)).toBe('b99-97');
  const round = () => page.evaluate(async () => {
    const box = document.querySelector('[role="tree"]')!;
    const frame = () => new Promise(done => { requestAnimationFrame(done); });
    const all: number[] = [];
    for (let step = 1; step <= 40; step++) {
      const start = performance.now();
      box.scrollTop = step * 3000;
      await frame();
      await frame();
      all.push(performance.now() - start);
    }
    return all.toSorted((a, b) => a - b)[36]!;
  });
  /* The best of three: what else runs on the machine makes a round slower, never faster. */
  const slow = Math.min(await round(), await round(), await round());
  /* The row with the focus stays, so the focus is not lost while others are in view. */
  expect(await focused(page)).toBe('b99-97');
  expect(await page.getByRole('treeitem').count()).toBeLessThan(80);
  expect(slow).toBeLessThan(120);
  await page.close();
});

test('a finger drags after a rest, and scrolls without one', async () => {
  const page = await open('ar', '', { hasTouch: true, isMobile: engine !== 'firefox' });
  const session = engine !== 'chromium' ? null : await page.context().newCDPSession(page);
  if (session) {
    const [from, to] = [(await row(page, 'desks').boundingBox())!, (await row(page, 'floor').boundingBox())!];
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
    await touch('touchStart', from.x + 200, from.y + from.height / 2);
    await page.locator('.lz-work-ghost').waitFor();
    await touch('touchMove', to.x + 200, to.y + to.height / 2 - 5);
    await touch('touchMove', to.x + 200, to.y + to.height / 2);
    await touch('touchEnd');
    await is(page, 'furniture(chairs) lamps(floor(desks)) cities locked');
  }
  /* The menu shows without a mouse. */
  expect(await row(page, 'chairs').locator('.lz-work-menu').evaluate(one => getComputedStyle(one).opacity)).toBe('1');
  await page.close();
});
