/* Throwaway: what does Firefox do with presses when several pages are open at once? */
import path from 'node:path';
import { firefox } from 'playwright';
import { serve } from '../../tests/lib/serve.mjs';
const server = await serve(path.resolve('docs/library/dist/site'));
const browser = await firefox.launch();
const log = () => {
  globalThis.seen = [];
  const say = text => globalThis.seen.push(`${Math.round(performance.now())} ${text}`);
  for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'keydown', 'focus', 'blur', 'scroll', 'scrollend', 'change'])
    addEventListener(type, e => say(`${type} ${e.key ?? ''} ${e.target?.localName ?? 'window'}.${e.target?.className?.baseVal ?? e.target?.className ?? ''} trusted=${e.isTrusted} focus=${document.hasFocus()}`), true);
};
const scenarios = {
  Rating: async page => {
    const star = n => page.getByRole('radio', { name: `${n} of 5`, exact: true });
    await star(4).focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('input:checked')?.getAttribute('value') !== '4' && document.querySelectorAll('.lz-rating')[0].querySelector('input:checked') === document.activeElement, null, { timeout: 8000 });
  },
  ImageCarousel: async page => {
    const place = n => page.waitForFunction(want => document.querySelector('.lz-carousel-bar output').textContent === want, `${n} of 3`, { timeout: 8000 });
    const next = page.getByRole('button', { name: 'Next image' });
    await next.click(); await place(2);
    await next.press('ArrowRight'); await place(3);
    await page.locator('.lz-carousel-thumbs button').first().click(); await place(1);
    await page.locator('.lz-carousel-track button').first().click();
    await page.getByRole('dialog').waitFor({ timeout: 8000 });
  },
};
for (const many of [1, 5]) for (const [name, run] of Object.entries(scenarios)) {
  let bad = 0;
  const one = async n => {
    const page = await browser.newPage({ viewport: { width: 900, height: 900 }, reducedMotion: 'reduce' });
    await page.addInitScript(log);
    await page.goto(`${server.url}/en/stage/${name}.html#language=en`);
    await page.locator('[data-stage] > *').first().waitFor();
    try { await run(page); } catch (error) {
      bad++;
      if (bad < 4) console.log(`--- ${name}, ${many} at once, number ${n}: ${String(error).split('\n').slice(0, 3).join(' | ')}\n${(await page.evaluate(() => globalThis.seen)).join('\n')}`);
    }
    await page.close();
  };
  for (let round = 0; round < 6; round++) await Promise.all(Array.from({ length: many }, (_, i) => one(round * many + i)));
  console.log(`== ${name}, ${many} at once: ${bad} of ${6 * many} failed`);
}
await browser.close();
server.close();
