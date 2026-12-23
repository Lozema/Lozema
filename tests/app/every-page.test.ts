import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Browser, ElementHandle, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, inject, test } from 'vitest';
import { SCENES } from '../app-pictures/pages.ts';
import { isChromium, launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { THEMES } from '../visual/scenes.mjs';
import { LANGUAGES, open, sql } from './app.ts';

/* QA-03.2: every page of the application as somebody meets it who uses only the keyboard, a screen reader, large text or a narrow
   window. Only in Chromium: Safari's Tab key passes over links and buttons unless a setting of the Mac says otherwise. The numbers go to artifacts/every-page.jsonl, from where docs/ACCESSIBILITY-AND-SPEED.md has them. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const NUMBERS = path.join(ROOT, 'artifacts/every-page.jsonl');
/* The order pages have tests of their own (orders, split). Pages that only an address in a message leads to are not in the menu. */
const EXTRA = ['/account/notices/choices', '/account/confirm-password', '/account/invitation'];
const PAGES = [
  ...new Set(SCENES.filter(scene => !scene.act && !scene.look && scene.person === undefined && !scene.address.startsWith('/orders')).map(scene => scene.address)),
  '/account/sign-in', ...EXTRA,
];
const SIGNED_OUT = ['/account/sign-in', '/account/invitation'];

let browser: Browser;
let records: { product: number; person: number };
beforeAll(async () => {
  browser = await launch();
  records = sql(`SELECT json_build_object('product', (SELECT min("ProductId") FROM "Products"), 'person', (SELECT "UserId" FROM "Users" WHERE "Username" = 'demo-editor'))`);
  fs.mkdirSync(path.dirname(NUMBERS), { recursive: true });
  fs.rmSync(NUMBERS, { force: true });
});
afterAll(async () => { await browser?.close(); });

/** A change of theme or size fades in, also for people who want no motion: then it takes a millisecond. */
const rest = (page: Page) => page.evaluate(async () => {
  const frame = () => new Promise(requestAnimationFrame);
  for (let still = 0, frames = 0; still < 2 && frames < 300; frames++) {
    await frame();
    still = document.getAnimations().some(one => one instanceof CSSTransition && one.playState !== 'finished') ? 0 : still + 1;
  }
});

async function arrive(address: string, lang: 'ar' | 'en'): Promise<Page> {
  const view = { viewport: { width: 1280, height: 800 } };
  const to = address.replace('{product}', String(records.product)).replace('{person}', String(records.person));
  const page = SIGNED_OUT.includes(address)
    ? await (await browser.newContext({ ...view, baseURL: inject('app').url, extraHTTPHeaders: { 'x-forwarded-proto': 'https' }, reducedMotion: 'reduce', locale: lang })).newPage()
    : await open(browser, `app-${lang}`, '/health/live', view);
  await page.goto(to);
  if (await page.evaluate(() => document.documentElement.lang) !== lang)
    await Promise.all([page.waitForEvent('load'), page.click(`button[name=language][value=${lang}]`)]);
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(() => !document.querySelector('.host-waiting, .host-late'));
  return page;
}

/** Faults that a program can find, in the look of now. `colors`: only the contrast. */
const findings = (page: Page, colors = false) => page.evaluate(async only => {
  /* The rule for the size of targets measures only the part in sight, so one that a bar half covers after scrolling would count as small. */
  scrollTo(0, 0);
  const { run } = (globalThis as unknown as { axe: { run(c: object, o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
  const { violations } = await run(document, { runOnly: only ? { type: 'rule', values: ['color-contrast'] } : ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
  return violations.flatMap(({ id, nodes }) => nodes.slice(0, 3).map(({ target }) => `${id}: ${target.join(' ')}`));
}, colors);

/** Text that a narrow window cuts off, where nothing can be scrolled to reach it. */
const outOfSight = (page: Page) => page.evaluate(() => {
  const faults: string[] = [];
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) faults.push(`the page is ${wide}px too wide`);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    const parent = text.parentElement!;
    if (!text.data.trim() || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const { left, right, width } = range.getBoundingClientRect();
    if (!width || (left >= -1 && right <= innerWidth + 1)) continue;
    /* It can be reached by scrolling, or it is only there for screen readers. The names of columns scroll with their rows. */
    let isFine = Boolean(parent.closest('.slick-header'));
    for (let box: HTMLElement | null = parent; box && !isFine; box = box.parentElement) {
      const style = getComputedStyle(box);
      isFine = style.clipPath !== 'none' || style.textOverflow === 'ellipsis' || box.offsetWidth <= 1 || (['auto', 'scroll'].includes(style.overflowX) && box.scrollWidth > box.clientWidth);
    }
    if (!isFine) faults.push(`out of sight: ${text.data.trim().slice(0, 40)}`);
  }
  return faults;
});

interface Stop { name: string; again: boolean; faults: string[] }
/** Where the focus is after a press of Tab, and what is wrong there. */
const stop = (page: Page) => page.evaluate(() => {
  const at = document.activeElement as HTMLElement | null;
  if (!at || at === document.body) return null;
  const shared = window as unknown as { met?: Set<Element> };
  const again = (shared.met ??= new Set()).has(at);
  shared.met.add(at);
  const faults: string[] = [];
  const { left, right, top, bottom } = at.getBoundingClientRect();
  if (bottom <= 0 || right <= 0 || top >= innerHeight || left >= innerWidth) faults.push('not in sight');
  else {
    /* A label or the frame of a field may lie over it, a header or a notice may not. */
    const middle = document.elementFromPoint((Math.max(left, 0) + Math.min(right, innerWidth)) / 2, (Math.max(top, 0) + Math.min(bottom, innerHeight)) / 2);
    const family = [at, at.parentElement!, ...(at as HTMLInputElement).labels ?? []];
    if (!middle || !family.some(one => one.contains(middle) || middle.contains(at))) faults.push(`covered by ${middle?.className}`);
  }
  /* The ring may stand on the frame around a field. At least three of its sides must be inside of every frame that cuts things off. */
  const hasRing = [at, at.parentElement!, at.parentElement!.parentElement!, ...(at as HTMLInputElement).labels ?? []].some(one => {
    const style = getComputedStyle(one);
    if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) < 1) return style.boxShadow !== 'none' && one !== at.parentElement!.parentElement;
    const reach = parseFloat(style.outlineOffset) + 1;
    const box = one.getBoundingClientRect();
    const sides = [box.top - reach, box.right + reach, box.bottom + reach, box.left - reach] as const;
    let cut = [false, false, false, false];
    for (let frame = one.parentElement; frame && frame !== document.body; frame = frame.parentElement) {
      if (getComputedStyle(frame).overflowX === 'visible') continue;
      const edge = frame.getBoundingClientRect();
      cut = [cut[0] || sides[0] < edge.top, cut[1] || sides[1] > edge.right, cut[2] || sides[2] > edge.bottom, cut[3] || sides[3] < edge.left] as boolean[];
    }
    return cut.filter(Boolean).length < 2;
  });
  if (!hasRing) faults.push('no ring');
  if (at.tabIndex > 0) faults.push('a place of its own in the order');
  return { name: `${at.tagName}.${at.className} ${(at.ariaLabel ?? at.textContent ?? '').trim().slice(0, 30)}`, again, faults };
}) as Promise<Stop | null>;

/** Goes through the whole page with Tab. A list with many rows ends after `most` stops; that it can be left is its own test. */
async function walk(page: Page, most = 60): Promise<{ stops: number; faults: string[] }> {
  const faults: string[] = [];
  let before = '';
  for (let stops = 0; ; stops++) {
    if (stops === most) return { stops, faults };
    await page.keyboard.press('Tab');
    await rest(page);
    const now = await stop(page);
    if (!now || (now.again && now.name !== before)) return { stops, faults };
    if (now.again) return { stops, faults: [...faults, `${now.name}: the focus does not go on`] };
    before = now.name;
    faults.push(...now.faults.map(fault => `${now.name}: ${fault}`));
  }
}

test.runIf(isChromium)('a planted fault of each kind is found', async () => {
  const page = await arrive('/account/profile', 'en');
  await page.evaluate(() => {
    const main = document.querySelector('main')!;
    main.insertAdjacentHTML('afterbegin', '<div class="planted-cut"><button>No ring here</button></div><button class="planted-away">Not in sight</button><p class="planted-wide">Too wide for a phone</p>');
    const style = new CSSStyleSheet();
    style.replaceSync('.planted-cut { overflow: hidden; inline-size: fit-content; } .planted-cut button { display: block; margin: 0; } .planted-away { position: fixed; inset-inline-start: -900px; } .planted-wide { inline-size: 700px; text-align: end; }');
    document.adoptedStyleSheets.push(style);
  });
  const { faults } = await walk(page);
  expect(faults.filter(fault => fault.includes('No ring here')).join()).toContain('no ring');
  expect(faults.filter(fault => fault.includes('Not in sight')).join()).toContain('not in sight');
  await page.setViewportSize({ width: 320, height: 640 });
  expect((await outOfSight(page)).join()).toMatch(/too wide.*out of sight: Too wide for a phone/);
  await page.context().close();
});

describe.runIf(isChromium).each(LANGUAGES)('%s', lang => {
  test.each(PAGES)('%s', async address => {
    const page = await arrive(address, lang);
    const problems: string[] = [];
    const { stops, faults } = await walk(page);
    problems.push(...faults);
    expect(await page.evaluate(() => document.getAnimations().filter(one => Number(one.effect?.getComputedTiming().duration) > 10).length), 'moves although nobody wants it').toBe(0);

    await page.evaluate(axe);
    problems.push(...await findings(page));
    /* The check of the pictures (tests/app-pictures) looks at the other pages in every theme. */
    if (EXTRA.includes(address)) for (const theme of THEMES) {
      await page.evaluate(name => { document.documentElement.dataset['lzTheme'] = name; }, theme);
      await rest(page);
      problems.push(...(await findings(page, true)).map(fault => `${theme}: ${fault}`));
    }
    /* 640 is a window of 1280 pixels at 200 percent, 320 the same at 400 percent. */
    for (const [width, height] of [[640, 400], [320, 640]] as const) {
      await page.setViewportSize({ width, height });
      await rest(page);
      problems.push(...[...await outOfSight(page), ...await findings(page)].map(fault => `${width}px: ${fault}`));
    }
    fs.appendFileSync(NUMBERS, `${JSON.stringify({ lang, address, stops, problems })}\n`);
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

/* What opens on each page, beside everything that says so itself with aria-haspopup. The hint of a button (lz-tip) comes back with the
   focus and is not meant here. */
const OPENERS: { address: string; more?: string | RegExp }[] = [
  { address: '/dashboard', more: 'header [popovertarget]:visible, header [aria-haspopup]:visible' },
  { address: '/products', more: /^(استيراد منتجات|Import products)$/ },
  { address: '/products/{product}', more: /^(حذف|Delete)$/ },
  { address: '/stock-movements' },
  { address: '/warehouses', more: 'main .lz-btn-main' },
  { address: '/reports' },
  { address: '/people', more: 'main .lz-btn-main' },
  { address: '/invitations', more: 'main .lz-btn-main' },
  { address: '/roles', more: 'main .lz-btn-main' },
  { address: '/audit' },
  { address: '/audit/retention', more: /^(تعليق جديد|New hold)$/ },
];

const inside = (page: Page) => page.evaluate(() => Boolean(document.activeElement!.closest('dialog[open], [popover]')));

describe.runIf(isChromium).each(LANGUAGES)('what opens, %s', lang => {
  test.each(OPENERS)('$address', async ({ address, more }) => {
    const page = await arrive(address, lang);
    const problems: string[] = [];
    await page.evaluate(axe);
    const own = more === undefined ? [] : await (typeof more === 'string' ? page.locator(more) : page.getByRole('button', { name: more })).elementHandles();
    /* One row stands for the others, but each kind of button in it is tried. */
    const all = [...own, ...await page.locator('main [aria-haspopup]:visible').elementHandles()];
    const met = new Set<string>();
    for (const opener of all) {
      const name = await (opener as ElementHandle<HTMLElement>).evaluate(node => {
        const cell = node.closest('.slick-cell');
        return cell ? `row, ${[...cell.classList].find(one => /^l\d/.test(one))}` : (node.ariaLabel ?? node.textContent!).trim();
      });
      if (met.has(name)) continue;
      met.add(name);
      await opener.focus();
      await page.keyboard.press('Enter');
      try { await page.waitForFunction(() => document.querySelector('dialog[open], :popover-open:not(.lz-tip)'), undefined, { timeout: 5000 }); } catch { problems.push(`${name}: nothing opens`); continue; }
      await page.waitForLoadState('networkidle');
      await rest(page);
      /* The menus of the header are lists right after their button, where the next Tab leads. The others take the focus. */
      if (await (opener as ElementHandle<HTMLElement>).evaluate(node => node.hasAttribute('popovertarget'))) await page.keyboard.press('Tab');
      if (!await inside(page)) problems.push(`${name}: the focus stays outside`);
      problems.push(...(await findings(page)).map(fault => `${name}: ${fault}`));
      if (await page.evaluate(() => Boolean(document.activeElement!.closest('dialog[open]')))) {
        const { faults } = await walk(page, 12);
        problems.push(...faults.map(fault => `${name}: ${fault}`));
        if (!await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement!.closest('dialog[open]')))) problems.push(`${name}: the focus leaves the dialog`);
      }
      await page.keyboard.press('Escape');
      try { await page.waitForFunction(() => !document.querySelector('dialog[open], :popover-open:not(.lz-tip)'), undefined, { timeout: 5000 }); } catch { problems.push(`${name}: Escape does not close it`); break; }
      if (!await opener.evaluate(async node => { await new Promise(done => { setTimeout(done, 50); }); return document.activeElement === node; })) problems.push(`${name}: the focus does not come back`);
    }
    fs.appendFileSync(NUMBERS, `${JSON.stringify({ lang, address, opened: met.size, problems })}\n`);
    expect(met.size).toBeGreaterThan(0);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  test('arranging the dashboard takes the focus and gives it back', async () => {
    const page = await arrive('/dashboard', lang);
    const arrange = page.getByRole('button', { name: /^(ترتيب اللوحة|Arrange)$/ });
    await arrange.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.closest('.host-board-tools'));
    await page.getByRole('button', { name: /^(إنهاء الترتيب|Stop arranging)$/ }).focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => arrange.evaluate(node => node === document.activeElement)).toBe(true);
    await page.context().close();
  });
});
