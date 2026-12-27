import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* A record in short beside its link: every way in and out, related records, and actions that the server may refuse. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { LozemaProvider } from '@lozema/react';
import { QuickView } from '@lozema/react/quick-view';
import { createRoot } from 'react-dom/client';
const at = new URLSearchParams(location.search);
window.loads = []; window.acts = []; window.lost = at.has('lost'); let approved = false;
const load = async id => {
  window.loads.push(id);
  await new Promise(done => setTimeout(done, at.has('slow') && id === 'mona' ? 400 : 20));
  if (window.lost) throw new TypeError('Failed to fetch');
  if (id === 'mona') return { title: 'Mona Ali', href: '#mona', groups: [{ title: 'Contact', facts: [{ label: 'Phone', value: '+966 50', ltr: true }] }], related: [{ id: 'order2', text: 'Order 2', detail: 'Last order' }] };
  if (id === 'order2') return { title: 'Order 2', href: '#2' };
  return { title: 'Order 1', summary: 'Shop', href: '#1', groups: [{ facts: [{ label: 'Amount', value: '1,250.00' }] }], related: [{ id: 'mona', text: 'Mona Ali', detail: 'Customer' }], actions: approved ? [] : [{ id: 'approve:1', text: 'Approve', variant: 'main' }, { id: 'hold:1', text: 'Hold' }] };
};
const act = async (action, record) => { window.acts.push([action.id, record]); await new Promise(done => setTimeout(done, 40)); if (at.has('refuse')) throw new Error('You may not.'); if (at.has('cut')) throw new TypeError('Failed to fetch'); approved = true; return 'Approved.'; };
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang}><main><h1>Orders</h1><button id="before">Before</button><div style={{ marginBlock: 200 }}><QuickView record="order1" href="#1" load={load} onAct={at.has('read') ? undefined : act}>Order 1</QuickView></div><button id="after">After</button></main></LozemaProvider>);`;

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
  ar: { show: 'عرض سريع: Order 1', back: 'العودة إلى: Order 1', close: 'إغلاق', retry: 'إعادة المحاولة', open: 'فتح السجل', failed: 'تعذّر التحميل. حاول مرة أخرى.', notDone: 'تعذّر التنفيذ. حاول مرة أخرى.' },
  en: { show: 'Quick view: Order 1', back: 'Back to: Order 1', close: 'Close', retry: 'Try again', open: 'Open the record', failed: 'This could not be loaded. Try again.', notDone: 'This did not work. Try again.' },
} as const;

async function open(lang: 'ar' | 'en', query = '', settings: BrowserContextOptions = {}): Promise<Page> {
  const url = `/quick-view-${lang}`;
  const sheets = ['core', 'content', 'quick-view'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Orders</title><meta name="viewport" content="width=device-width">${sheets}</head><body><div id="app"></div></body></html>`);
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, reducedMotion: 'reduce', ...settings });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('.lz-quick-link').waitFor();
  return page;
}
const card = (page: Page) => page.getByRole('dialog');
const title = (page: Page) => page.locator('.lz-quick-name');
const isTitle = (page: Page, name: string) => page.waitForFunction(wanted => document.activeElement?.matches('.lz-quick-name') && document.activeElement.textContent === wanted, name);
const list = <T,>(page: Page, name: 'loads' | 'acts') => page.evaluate(one => (window as unknown as Record<string, unknown>)[one], name) as Promise<T[]>;
const violations = async (page: Page) => {
  await page.addScriptTag({ content: axe });
  return page.evaluate(async () => (await (window as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('main')).violations.map(one => one.id));
};

/* Playwright's Firefox mixes up the mouse when several of its windows are used at the same moment, so there one page is used after the other. */
(engine === 'firefox' ? describe : describe.concurrent).each(['ar', 'en'] as const)('in %s', lang => {
  const w = words[lang];
  const button = (page: Page) => page.getByRole('button', { name: w.show });

  test('the keyboard opens it, goes through, and comes back to the button', async () => {
    const page = await open(lang);
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    expect(await card(page).count()).toBe(0);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await isTitle(page, 'Order 1');
    await page.getByRole('button', { name: 'Approve' }).waitFor();
    expect(await violations(page)).toEqual([]);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe(w.close);
    await page.keyboard.press('Escape');
    await card(page).waitFor({ state: 'detached' });
    expect(await button(page).evaluate(one => one === document.activeElement)).toBe(true);
    /* Leaving it with Tab closes it too, and the focus goes on. */
    await page.keyboard.press('Enter');
    await page.getByRole('link', { name: w.open }).focus();
    await page.keyboard.press('Tab');
    await card(page).waitFor({ state: 'detached' });
    expect(await page.evaluate(() => document.activeElement!.id)).toBe('after');
    await page.close();
  });

  test('the resting mouse opens it without taking the focus, and may cross to it', async () => {
    const page = await open(lang);
    await page.locator('#before').focus();
    await page.getByRole('link', { name: 'Order 1' }).hover();
    await card(page).waitFor();
    expect(await page.evaluate(() => document.activeElement!.id)).toBe('before');
    await page.getByRole('button', { name: 'Approve' }).hover();
    await page.waitForTimeout(400);
    expect(await card(page).isVisible()).toBe(true);
    await page.mouse.move(500, 5);
    await card(page).waitFor({ state: 'detached' });
    /* Pressed once inside it stays, also when the mouse goes. */
    await page.getByRole('link', { name: 'Order 1' }).hover();
    await card(page).waitFor();
    await page.getByRole('button', { name: /Mona/ }).click();
    await page.mouse.move(500, 5);
    await page.waitForTimeout(400);
    expect(await title(page).textContent()).toBe('Mona Ali');
    await page.mouse.click(5, 5);
    await card(page).waitFor({ state: 'detached' });
    await page.close();
  });

  test('a mouse that only passes asks for nothing', async () => {
    const page = await open(lang);
    /* The time of the page stands still between the two moves: on a slow machine that pause is itself long enough to count as resting there. */
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    await page.getByRole('link', { name: 'Order 1' }).hover();
    await page.clock.runFor(50);
    await page.mouse.move(500, 5);
    await page.clock.runFor(600);
    await page.clock.resume();
    await page.waitForTimeout(200);
    expect(await list(page, 'loads')).toEqual([]);
    await page.close();
  });

  test('a related record opens in the same place, with a way back that asks nothing again', async () => {
    const page = await open(lang, '?slow');
    await button(page).click();
    await page.getByRole('button', { name: /Mona/ }).click();
    /* Its name stands there before the answer. */
    await isTitle(page, 'Mona Ali');
    await page.getByText('+966 50').waitFor();
    await page.getByRole('button', { name: /Order 2/ }).click();
    await isTitle(page, 'Order 2');
    expect(await page.getByRole('button', { name: /Mona Ali/ }).count()).toBe(1);
    await page.getByRole('button', { name: /Mona Ali/ }).click();
    await page.getByRole('button', { name: w.back }).click();
    await isTitle(page, 'Order 1');
    expect(await page.getByRole('button', { name: w.back }).count()).toBe(0);
    expect(await list(page, 'loads')).toEqual(['order1', 'mona', 'order2']);
    await page.close();
  });

  test('an action runs once, says what happened, and the record is asked for again', async () => {
    const page = await open(lang);
    await button(page).click();
    await page.getByRole('button', { name: 'Approve' }).evaluate(one => { (one as HTMLElement).focus(); (one as HTMLElement).click(); (one as HTMLElement).click(); });
    await page.locator('.lz-quick p[aria-live]', { hasText: 'Approved.' }).waitFor();
    await page.getByRole('button', { name: 'Hold' }).waitFor({ state: 'detached' });
    expect([await list(page, 'acts'), await list(page, 'loads')]).toEqual([[['approve:1', 'order1']], ['order1', 'order1']]);
    await isTitle(page, 'Order 1');
    await page.close();
  });

  test('a refusal and a lost connection say so, and the buttons stay', async () => {
    const [refused, cut] = await Promise.all([open(lang, '?refuse'), open(lang, '?cut')]);
    for (const page of [refused, cut]) {
      await button(page).click();
      await page.getByRole('button', { name: 'Approve' }).click();
    }
    await refused.getByRole('alert').filter({ hasText: 'You may not.' }).waitFor();
    await cut.getByRole('alert').filter({ hasText: w.notDone }).waitFor();
    expect(await refused.getByRole('button', { name: 'Approve' }).isVisible()).toBe(true);
    await Promise.all([refused.close(), cut.close()]);
  });

  test('a record that did not come is asked for again', async () => {
    const page = await open(lang, '?lost');
    await button(page).click();
    await page.getByRole('alert').filter({ hasText: w.failed }).waitFor();
    await page.evaluate(() => { (window as unknown as { lost: boolean }).lost = false; });
    await page.getByRole('button', { name: w.retry }).click();
    await page.getByText('1,250.00').waitFor();
    expect(await page.getByRole('alert').count()).toBe(0);
    await page.close();
  });

  test('without a way to act there are no actions', async () => {
    const page = await open(lang, '?read');
    await button(page).click();
    await page.getByText('1,250.00').waitFor();
    expect(await page.getByRole('button', { name: 'Approve' }).count()).toBe(0);
    await page.close();
  });

  test('on a phone it comes from below, by a finger on the button', async () => {
    const page = await open(lang, '', { viewport: { width: 360, height: 640 }, hasTouch: true });
    await button(page).tap();
    await page.getByRole('button', { name: 'Approve' }).waitFor();
    const box = (await card(page).boundingBox())!;
    expect([Math.round(box.x), Math.round(box.width), Math.round(box.y + box.height)]).toEqual([0, 360, 640]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.getByRole('button', { name: w.close }).tap();
    await card(page).waitFor({ state: 'detached' });
    await page.close();
  });
});
