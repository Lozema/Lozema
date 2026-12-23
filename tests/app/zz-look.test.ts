import { test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { open } from './app.ts';
test('look', async () => {
  const browser = await launch();
  for (let k = 0; k < 6; k++) {
    const page = await open(browser, 'app-en', '/texts');
    await page.locator('.slick-row').first().waitFor();
    await page.evaluate(() => {
      const t0 = performance.now();
      const log: unknown[] = [];
      Object.assign(globalThis, { log });
      const v = () => document.querySelector('.slick-viewport.sg-body')!;
      const add = (what: string) => log.push([Math.round(performance.now() - t0), what, Math.round(v().scrollTop), document.activeElement?.className.slice(0, 30), document.querySelector('.lz-cell-input') ? 'open' : '-', document.querySelector('.lz-grid-more output')!.textContent]);
      Object.assign(globalThis, { add });
      for (const name of ['scroll', 'keydown', 'keyup', 'focusin', 'focusout', 'dblclick', 'input', 'resize']) window.addEventListener(name, e => add(`${name} ${(e.target as HTMLElement).className?.slice?.(0, 30) ?? 'w'} ${(e as KeyboardEvent).key ?? ''}`), true);
      const f = globalThis.fetch; globalThis.fetch = (...a) => { add(`fetch ${String(a[0]).slice(-40)}`); return f(...a); };
      const s = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (...a: unknown[]) { add(`xhr ${String(a[1]).slice(-40)}`); return (s as (...b: unknown[]) => void).apply(this, a); } as never;
    });
    const add = (what: string) => page.evaluate(w => (globalThis as never as { add: (w: string) => void }).add(w), what);
    await page.locator('.slick-row').first().locator('.slick-cell').nth(1).dblclick();
    await page.locator('.lz-cell-input').fill('...');
    await add('filled');
    await page.evaluate(() => { const at = document.querySelector('.slick-viewport.sg-body')!; at.scrollTop = at.scrollHeight; });
    await add('scrolled');
    await page.waitForTimeout(300);
    await add('waited');
    await page.keyboard.press('Escape');
    await add('escaped');
    await page.waitForTimeout(2500);
    await add('end');
    console.log(`TRY ${k}\n${(await page.evaluate(() => (globalThis as never as { log: unknown[] }).log)).map(one => JSON.stringify(one)).join('\n')}`);
    await page.context().close();
  }
  await browser.close();
}, 120_000);
