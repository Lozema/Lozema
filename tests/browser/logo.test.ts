import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { MODES } from '../tokens/read-tokens';

/* The owner's rules for the logo: white on its own red in every theme, only the L on tablets and phones, one short movement, never mirrored. */
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await launch({ args: [] });
  server = await serve(ROOT);
  for (const [lang, dir] of [['ar', 'rtl'], ['en', 'ltr']] as const)
    server.pages.set(
      `/logo-${lang}`,
      `<!doctype html><html lang="${lang}" dir="${dir}" data-lz-theme="haly"><title>logo</title><link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-core.css"><style>header{display:flex;block-size:48px}</style>
      <body><header><a class="lz-logo lz-logo-header" href="#" aria-label="Lozema"></a></header><main><h1>Lozema</h1></main>
      <script type="module">import { startLogo } from '/src/Lozema.Core/dist/lozema-core.js'; globalThis.stopLogo = startLogo(document.querySelector('.lz-logo'), new URLSearchParams(location.search).get('place') ?? 'app');</script></body></html>`,
    );
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

const open = async (lang: 'ar' | 'en', options: BrowserContextOptions = {}): Promise<Page> => {
  const page = await browser.newPage(options);
  await page.goto(`${server.url}/logo-${lang}`);
  await page.waitForFunction(() => 'stopLogo' in globalThis);
  return page;
};
const plays = (page: Page) => page.$eval('.lz-logo', e => e.querySelector('svg') !== null);
const picture = async (page: Page) => (await page.locator('.lz-logo').screenshot()).toString('base64');
const still = { reducedMotion: 'reduce' } as const;
const wide = { width: 1200, height: 800 };
const tablet = { width: 1199, height: 800 };

/** The average difference of two pictures, from 0 to 1, and the share of white in the second. */
const compare = (page: Page, a: string, b: string) =>
  page.evaluate(async pair => {
    const [x, y] = await Promise.all(
      pair.map(async s => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
        const c = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        c.drawImage(image, 0, 0);
        return c.getImageData(0, 0, image.width, image.height).data;
      }),
    );
    let sum = 0;
    let white = 0;
    for (let i = 1; i < x!.length; i += 4) {
      sum += Math.abs(x![i]! - y![i]!) / 255;
      if (y![i]! > 200) white++;
    }
    return { far: sum / (x!.length / 4), white: white / (y!.length / 4) };
  }, [a, b]);

test('white on #E52405 in every theme and in high contrast, and the same in Arabic and English', async () => {
  for (const viewport of [wide, tablet]) {
    const [ar, en] = [await open('ar', { ...still, viewport }), await open('en', { ...still, viewport })];
    const first = await picture(en);
    expect((await compare(en, first, first)).white).toBeGreaterThan(0.05);
    for (const page of [ar, en])
      for (const mode of MODES) {
        const colors = await page.evaluate(m => {
          document.documentElement.dataset['lzTheme'] = m;
          const s = getComputedStyle(document.querySelector('.lz-logo')!);
          return [s.backgroundColor, s.color];
        }, mode);
        expect(colors, mode).toEqual(['rgb(229, 36, 5)', 'rgb(255, 255, 255)']);
        expect((await compare(page, first, await picture(page))).far, mode).toBeLessThan(0.002);
      }
    await ar.close();
    await en.close();
  }
});

test('the name from 1200px, only the L below', async () => {
  const page = await open('ar', { ...still, viewport: wide });
  const box = () => page.$eval('.lz-logo', e => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]);
  expect(await box()).toEqual([139, 48]);
  await page.setViewportSize(tablet);
  expect(await box()).toEqual([48, 48]);
  await page.close();
});

test.each([['wide', wide], ['tablet', tablet]])('%s: plays once on opening, ends on the still logo, and plays again under the pointer only', async (_, viewport) => {
  const page = await open('ar', { viewport });
  expect(await plays(page)).toBe(true);
  /* the last moment of the film against the still logo */
  await page.$eval('.lz-logo > svg', e => { (e as SVGSVGElement).pauseAnimations(); (e as SVGSVGElement).setCurrentTime(60); });
  const last = await picture(page);
  await page.waitForFunction(() => !document.querySelector('.lz-logo > svg'), null, { timeout: 5000 });
  /* the limit of the approved preview: the browser rounds the still logo to whole pixels, but not the moving one */
  expect((await compare(page, last, await picture(page))).far).toBeLessThan(0.04);

  await page.reload();
  await page.waitForFunction(() => 'stopLogo' in globalThis);
  expect(await plays(page), 'not on every page').toBe(false);
  await page.hover('.lz-logo');
  expect(await plays(page), 'under the pointer').toBe(true);
  await page.goto(`${server.url}/logo-ar?place=sign-in`);
  await page.waitForFunction(() => 'stopLogo' in globalThis);
  expect(await plays(page), 'at the sign-in page').toBe(true);
  await page.goto(`${server.url}/logo-ar`);
  await page.waitForFunction(() => 'stopLogo' in globalThis);
  expect(await plays(page), 'after signing in').toBe(true);
  await page.close();
});

test('stands still for people who ask for less motion', async () => {
  const page = await open('en', still);
  expect(await plays(page)).toBe(false);
  await page.hover('.lz-logo');
  expect(await plays(page)).toBe(false);
  await page.close();
});
