import fs from 'node:fs';
import { createRequire } from 'node:module';
import type { Page } from 'playwright';
import { expect } from 'vitest';

const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** No script error, no accessibility finding and no sideways scrolling, on a desktop and on a phone. */
export async function check(page: Page, errors: readonly string[]) {
  expect(errors).toEqual([]);
  await page.evaluate(axe);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    /* With less motion the framework gives every change a millisecond, also the new sizes of a narrow window, and one change starts the next: the side menu gets its width first and its colors a frame later. */
    await page.evaluate(async () => {
      for (let quiet = 0; quiet < 2;) {
        await new Promise(resolve => { requestAnimationFrame(resolve); });
        /* A card out of sight is left as it was until somebody scrolls to it (content-visibility), and in Firefox its change does not end before. It can also leave the sight during a change. */
        const changes = document.getAnimations().filter(one => one instanceof CSSTransition && (one.effect as KeyframeEffect).target?.checkVisibility({ contentVisibilityAuto: true }));
        quiet = changes.length ? 0 : quiet + 1;
        await Promise.race([Promise.allSettled(changes.map(one => one.finished)), new Promise(resolve => { setTimeout(resolve, 500); })]);
      }
    });
    /* A page shows its tools and its list together, but Safari takes a moment to pass that on to each part. Until then a field is in sight and its name is not. A name that stays hidden is found below. */
    await page.waitForFunction(() => {
      const isHidden = (one: Element) => getComputedStyle(one).visibility === 'hidden';
      return [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')].every(field => isHidden(field) || ![...field.labels ?? []].some(isHidden));
    }, undefined, { timeout: 5000 }).catch(() => undefined);
    /* It has no way into the closed frame of a module, and only its own letters to it fail, which Firefox reports as an error of the page. */
    expect(await page.evaluate(async () => {
      const { violations } = await (globalThis as never as { axe: { run: (what: Document, how: object) => Promise<{ violations: { id: string; nodes: { target: unknown }[] }[] }> } }).axe.run(document, { iframes: false });
      return violations.map(({ id, nodes }) => `${id}: ${JSON.stringify(nodes[0]?.target)}`);
    })).toEqual([]);
    /* With the names of what sticks out, because that differs from browser to browser. */
    const { wide, by } = await page.evaluate(() => {
      /* A part that is placed is only cut by what it is placed in. */
      const around = (one: Element) => { const { position } = getComputedStyle(one); return position === 'fixed' ? null : position === 'absolute' ? (one as HTMLElement).offsetParent : one.parentElement; };
      const isCut = (one: Element): boolean => { const box = around(one); return !!box && box !== document.body && box !== document.documentElement && (getComputedStyle(box).overflowX !== 'visible' || isCut(box)); };
      const out = [...document.body.querySelectorAll('*')].filter(one => { const { left, right } = one.getBoundingClientRect(); return (left < -1 || right > innerWidth + 1) && !isCut(one); });
      return { wide: document.documentElement.scrollWidth, by: out.slice(0, 5).map(one => `${one.tagName} ${one.className} ${getComputedStyle(one).position} ${JSON.stringify(one.getBoundingClientRect())}`) };
    });
    expect(wide, by.join('\n')).toBe(width);
  }
}
