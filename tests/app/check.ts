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
    expect(await page.evaluate(async () => {
      const { violations } = await (globalThis as never as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: unknown }[] }[] }> } }).axe.run();
      return violations.map(({ id, nodes }) => `${id}: ${JSON.stringify(nodes[0]?.target)}`);
    })).toEqual([]);
    /* With the names of what sticks out, because that differs from browser to browser. */
    const { wide, by } = await page.evaluate(() => {
      const isCut = (one: Element): boolean => one !== document.body && (getComputedStyle(one).overflowX !== 'visible' || (!!one.parentElement && isCut(one.parentElement)));
      const out = [...document.body.querySelectorAll('*')].filter(one => { const { left, right } = one.getBoundingClientRect(); return (left < -1 || right > innerWidth + 1) && !(one.parentElement && isCut(one.parentElement)); });
      return { wide: document.documentElement.scrollWidth, by: out.slice(0, 5).map(one => `${one.tagName} ${one.className} ${getComputedStyle(one).position} ${JSON.stringify(one.getBoundingClientRect())}`) };
    });
    expect(wide, by.join('\n')).toBe(width);
  }
}
