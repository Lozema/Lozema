import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* The notices behind the bell of AppShell: groups with their numbers, what is important, and decisions that the server may refuse. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { AppShell, ThemeProvider } from '@lozema/react/shell';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const query = new URLSearchParams(location.search);
const language = document.documentElement.lang;
const approve = { id: 'approve:12', text: 'Approve', variant: 'main' };
const all = [
  { id: '6', text: 'Stock is low', icon: 'box', href: '#6', time: '2026-12-22T11:55:00Z', unread: true, group: 'stock' },
  { id: '5', text: 'Order 5 was approved', icon: 'check', href: '#5', time: '2026-12-22T11:50:00Z', unread: true, group: 'approvals' },
  { id: '4', text: 'Order 4 waits', icon: 'check', href: '#4', time: '2026-12-22T11:00:00Z', unread: true, group: 'approvals', priority: 'high', actions: [approve, { id: 'reject:12', text: 'Reject', reason: 'needed' }, { id: 'later:12', text: 'Later', reason: 'optional' }] },
  { id: '3', text: 'Read before', icon: 'box', href: '#3', time: '2026-12-21T11:00:00Z', group: 'stock' },
  { id: '2', text: 'From nowhere', icon: 'mail', href: '#2', time: '2026-12-20T11:00:00Z', unread: true, group: 'gone' },
];
const groups = [{ id: 'approvals', title: 'Approvals', unread: query.has('more') ? 40 : undefined }, { id: 'stock', title: 'Stock' }, { id: 'empty', title: 'Nothing here' }];
window.acts = []; window.heard = [];
function App() {
  const [notices, setNotices] = useState(query.has('plain') ? all.map(({ group, priority, actions, ...one }) => one) : all);
  const act = async (notice, action, reason) => {
    window.acts.push([notice.id, action.id, reason ?? null]);
    await new Promise(done => setTimeout(done, 60));
    if (query.has('lost')) throw new TypeError('Failed to fetch');
    if (query.has('refuse')) throw new Error('You may not approve.');
    if (query.has('late')) return 'Sami was faster.';
    if (query.has('next')) setNotices(now => now.map(one => one.id === '4' ? { ...one, actions: [{ ...approve, id: 'approve:13' }] } : one));
    return query.has('silent') ? undefined : 'Done: ' + action.id;
  };
  return <AppShell menu={[{ id: 'start', icon: 'chart', pages: [{ id: 'home', name: 'Home', icon: 'chart', href: '#' }] }]} current="home" notices={notices} noticeGroups={query.has('plain') ? undefined : groups} unread={query.has('more') ? 43 : undefined} allNotices="#all" onNoticeAction={act}
    onNotice={id => { window.heard.push(id); setNotices(now => now.map(one => one.id === id ? { ...one, unread: false } : one)); }} onReadAll={() => { window.heard.push('all'); }}><h1>Home</h1></AppShell>;
}
createRoot(document.getElementById('app')).render(<ThemeProvider language={language} dates={{ now: '2026-12-22T12:00:00Z' }}><App /></ThemeProvider>);`;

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

const words = { ar: { high: 'مهم', reason: 'السبب', cancel: 'إلغاء', other: 'أخرى', failed: 'تعذّر التنفيذ. حاول مرة أخرى.', needed: 'اكتب السبب.', done: 'تم.' }, en: { high: 'Important', reason: 'Reason', cancel: 'Cancel', other: 'Other', failed: 'This did not work. Try again.', needed: 'Enter the reason.', done: 'Done.' } } as const;

async function open(lang: 'ar' | 'en', query = '', width = 1000): Promise<Page> {
  const url = `/notice-list-${lang}`;
  const sheets = ['core', 'notice-list'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Notices</title><meta name="viewport" content="width=device-width">${sheets}</head><body><div id="app"></div></body></html>`);
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('[popovertarget="shell-notices"]').click();
  await page.locator(query.includes('plain') ? '.lz-notice' : '.lz-notice-group').first().waitFor();
  return page;
}
const acts = (page: Page) => page.evaluate(() => (window as unknown as { acts: unknown[] }).acts);
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
const groups = (page: Page) => page.locator('.lz-notice-group').evaluateAll(all => all.map(one => [one.querySelector('h3 button > span')!.textContent, one.querySelector('.lz-notice-count bdi')?.textContent ?? '', [...one.querySelectorAll('.lz-notice')].map(notice => (notice as HTMLElement).dataset['lzNotice']).join(' ')].join('|')));
const total = (page: Page) => page.locator('.lz-count [data-lz-unread]').getAttribute('data-lz-unread');
const button = (page: Page, name: string) => page.locator('#shell-notices').getByRole('button', { name, exact: true });
const focused = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).dataset['lzNotice'] ?? document.activeElement!.textContent);

describe.concurrent.each(['ar', 'en'] as const)('in %s', lang => {
  const w = words[lang];

  test('groups stand in their order with their unread numbers, the important one first', async () => {
    const page = await open(lang);
    expect(await groups(page)).toEqual(['Approvals|2|4 5', 'Stock|1|6 3', `${w.other}|1|2`]);
    const first = page.locator('[data-lz-notice="4"]');
    expect(await first.innerText()).toContain(w.high);
    /* Coming first does not hide when it came. */
    expect(await first.locator('.lz-muted').innerText()).toMatch(lang === 'ar' ? /ساعة/ : /hour/);
    expect(await page.locator('[data-lz-notice="5"]').innerText()).not.toContain(w.high);
    await page.addScriptTag({ content: axe });
    expect(await page.evaluate(async () => (await (window as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string }[] }> } }).axe.run('#shell-notices')).violations.map(one => one.id))).toEqual([]);
    await page.close();
  });

  test('a group closes and opens, and its number stays right', async () => {
    const page = await open(lang);
    const head = page.locator('.lz-notice-group h3 button').first();
    await head.click();
    expect(await head.getAttribute('aria-expanded')).toBe('false');
    expect(await page.locator('[data-lz-notice="4"]').isVisible()).toBe(false);
    expect((await groups(page))[0]).toBe('Approvals|2|4 5');
    /* The arrow keys pass over what is closed. */
    await page.locator('[data-lz-notice="6"]').focus();
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).not.toBe('5');
    await head.click();
    await page.locator('[data-lz-notice="5"]').click();
    if (!(await page.locator('#shell-notices').isVisible())) await page.locator('[popovertarget="shell-notices"]').click();
    expect((await groups(page))[0]).toBe('Approvals|1|4 5');
    expect([await total(page), await heard(page)]).toEqual(['3', ['5']]);
    await page.locator('[data-lz-read-all]').click();
    /* The bell tells the list, which draws itself a moment later. */
    await expect.poll(async () => (await groups(page)).map(one => one.split('|')[1])).toEqual(['', '', '']);
    await page.close();
  });

  test('the number of the server counts more than the list shows', async () => {
    const page = await open(lang, '?more');
    expect((await groups(page))[0]).toBe('Approvals|40|4 5');
    await button(page, 'Approve').click();
    await page.getByText('Done: approve:12').waitFor();
    expect([await total(page), await heard(page)]).toEqual(['42', ['4']]);
    await page.locator('[data-lz-read-all]').click();
    await expect.poll(async () => (await groups(page))[0]).toBe('Approvals||4 5');
    await page.close();
  });

  test('a decision runs once, says what happened, reads the notice and keeps the focus', async () => {
    const page = await open(lang);
    await button(page, 'Approve').focus();
    expect(await button(page, 'Approve').evaluate(one => document.getElementById(one.getAttribute('aria-describedby')!)?.textContent)).toBe('Order 4 waits');
    /* Another button does nothing while the first one runs. All in one go, or a slow browser presses it after the answer. */
    await button(page, 'Approve').evaluate(one => {
      const other = [...one.parentElement!.querySelectorAll('button')].find(found => found.textContent === 'Reject')!;
      for (const pressed of [one as HTMLElement, one as HTMLElement, other]) pressed.click();
    });
    await page.locator('.lz-notice-act > p[aria-live="polite"]', { hasText: 'Done: approve:12' }).waitFor();
    expect(await acts(page)).toEqual([['4', 'approve:12', null]]);
    expect(await page.locator('.lz-notice-act button').count()).toBe(0);
    expect([await focused(page), await total(page), await heard(page)]).toEqual(['4', '3', ['4']]);
    await page.close();
  });

  test('a rejection asks for its reason, and Escape goes back one step', async () => {
    const page = await open(lang);
    await button(page, 'Reject').click();
    const field = page.getByRole('textbox', { name: w.reason });
    await field.waitFor();
    expect(await field.evaluate(one => one === document.activeElement)).toBe(true);
    await button(page, 'Reject').click();
    expect(await field.getAttribute('aria-invalid')).toBe('true');
    await page.getByText(w.needed).waitFor();
    expect(await acts(page)).toEqual([]);
    /* The arrows move in the text, not in the list. */
    await field.fill('Too much');
    await page.keyboard.press('ArrowDown');
    expect(await field.evaluate(one => one === document.activeElement)).toBe(true);
    await page.keyboard.press('Escape');
    await field.waitFor({ state: 'detached' });
    expect(await page.locator('#shell-notices').isVisible()).toBe(true);
    await page.waitForFunction(() => document.activeElement?.textContent === 'Reject');
    /* What was written is still there. */
    await page.keyboard.press('Enter');
    expect(await field.inputValue()).toBe('Too much');
    await button(page, 'Reject').click();
    await page.getByText('Done: reject:12').waitFor();
    expect(await acts(page)).toEqual([['4', 'reject:12', 'Too much']]);
    await page.close();
  });

  test('an optional reason may stay empty', async () => {
    const page = await open(lang, '?silent');
    await button(page, 'Later').click();
    await button(page, 'Later').click();
    await page.locator('.lz-notice-act > p[aria-live="polite"]', { hasText: w.done }).waitFor();
    expect(await acts(page)).toEqual([['4', 'later:12', null]]);
    await page.close();
  });

  test('a refusal shows in the words of the server, and the buttons stay', async () => {
    const page = await open(lang, '?refuse');
    await button(page, 'Approve').click();
    await page.getByRole('alert').getByText('You may not approve.').waitFor();
    expect(await button(page, 'Approve').count()).toBe(1);
    expect(await total(page)).toBe('4');
    await page.close();
    const lost = await open(lang, '?lost');
    await button(lost, 'Approve').click();
    await lost.getByRole('alert').getByText(w.failed).waitFor();
    await lost.close();
  });

  test('somebody else was faster: the answer takes the place of the buttons', async () => {
    const page = await open(lang, '?late');
    await button(page, 'Approve').click();
    await page.getByText('Sami was faster.').waitFor();
    expect(await page.locator('.lz-notice-act button').count()).toBe(0);
    await page.close();
  });

  test('a new question about the same thing has buttons again', async () => {
    const page = await open(lang, '?next');
    await button(page, 'Approve').click();
    await page.waitForFunction(() => document.querySelectorAll('.lz-notice-act button').length === 1);
    await button(page, 'Approve').click();
    await page.waitForFunction(() => (window as unknown as { acts: unknown[] }).acts.length === 2);
    expect((await acts(page))[1]).toEqual(['4', 'approve:13', null]);
    await page.close();
  });

  test('notices without the new fields look as before', async () => {
    const page = await open(lang, '?plain');
    expect(await page.locator('.lz-notices > ul > li > a.lz-notice').count()).toBe(5);
    expect(await page.locator('.lz-notice-group, .lz-notice-act, .lz-badge').count()).toBe(0);
    await page.close();
  });

  test('nothing is cut off on a phone', async () => {
    const page = await open(lang, '', 320);
    await button(page, 'Reject').click();
    expect(await page.locator('#shell-notices').evaluate(one => one.scrollWidth - one.clientWidth)).toBeLessThanOrEqual(0);
    await page.close();
  });
});
