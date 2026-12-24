import fs from 'node:fs';
import { createRequire } from 'node:module';
import type { Page } from 'playwright';

/* What stands in the way of somebody who uses only the keyboard, a screen reader, large text or a narrow window. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** A change of theme or size fades in, also for people who want no motion: then it takes a millisecond. */
export const rest = (page: Page) => page.evaluate(async () => {
  const frame = () => new Promise(requestAnimationFrame);
  for (let still = 0, frames = 0; still < 2 && frames < 300; frames++) {
    await frame();
    still = document.getAnimations().some(one => one instanceof CSSTransition && one.playState !== 'finished') ? 0 : still + 1;
  }
});

/** Faults that a program can find, in the look of now. `colors`: only the contrast. */
export const findings = async (page: Page, colors = false) => {
  if (!await page.evaluate(() => 'axe' in globalThis)) await page.evaluate(axe);
  return page.evaluate(async only => {
  /* The rule for the size of targets measures only the part in sight, so one that a bar half covers after scrolling would count as small. */
  scrollTo(0, 0);
  const { run } = (globalThis as unknown as { axe: { run(c: object, o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
  const { violations } = await run(document, { runOnly: only ? { type: 'rule', values: ['color-contrast'] } : ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
  return violations.flatMap(({ id, nodes }) => nodes.slice(0, 3).map(({ target }) => `${id}: ${target.join(' ')}`));
}, colors);
};

/** Text that a narrow window cuts off, where nothing can be scrolled to reach it. */
export const outOfSight = (page: Page) => page.evaluate(() => {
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

/** The focus stands on the last control of the page, and the page did not hold it there. */
const isLeft = (page: Page) => page.evaluate(() => {
  const at = document.activeElement!;
  const isNext = (one: HTMLElement) => one.tabIndex >= 0 && one.checkVisibility() && !one.matches(':disabled, [inert] *') && (at.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  /* The radio buttons of one group are one stop. */
  const isSameGroup = (one: HTMLElement) => one instanceof HTMLInputElement && at instanceof HTMLInputElement && one.type === 'radio' && at.type === 'radio' && one.name === at.name;
  return (globalThis as { tabTaken?: boolean }).tabTaken === false && ![...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]')].some(one => isNext(one) && !isSameGroup(one));
});

/** Goes through the whole page with Tab. A list with many rows ends after `most` stops; that it can be left is its own test. */
export async function walk(page: Page, most = 60): Promise<{ stops: number; faults: string[] }> {
  const faults: string[] = [];
  let before = '';
  /* Whether the page itself took the last Tab. Where another script stopped the event, nobody knows, so that counts as taken. */
  await page.evaluate(() => {
    const shared = globalThis as { tabTaken?: boolean };
    addEventListener('keydown', () => { shared.tabTaken = true; }, true);
    addEventListener('keydown', event => { shared.tabTaken = event.defaultPrevented; });
  });
  for (let stops = 0; ; stops++) {
    if (stops === most) return { stops, faults };
    await page.keyboard.press('Tab');
    await rest(page);
    const now = await stop(page);
    if (!now || (now.again && now.name !== before)) return { stops, faults };
    /* Firefox goes on from the last control to the browser itself, and the page keeps naming that control. */
    if (now.again && await isLeft(page)) return { stops, faults };
    if (now.again) return { stops, faults: [...faults, `${now.name}: the focus does not go on`] };
    before = now.name;
    faults.push(...now.faults.map(fault => `${now.name}: ${fault}`));
  }
}

/** 640 is a window of 1280 pixels at 200 percent, 320 the same at 400 percent. */
export async function narrow(page: Page): Promise<string[]> {
  const faults: string[] = [];
  for (const [width, height] of [[640, 400], [320, 640]] as const) {
    await page.setViewportSize({ width, height });
    await rest(page);
    faults.push(...[...await outOfSight(page), ...await findings(page)].map(fault => `${width}px: ${fault}`));
  }
  return faults;
}
