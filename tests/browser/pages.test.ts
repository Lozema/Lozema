import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { LANGUAGES, scenes, SIZES, THEMES } from '../visual/scenes.mjs';

/* Every scene of the visual check, in both directions, on three sizes, in every theme: no axe finding, no sideways scroll, mirrored layout. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
/* The colors of Haly Blue Classic are locked, weak ones included. They are listed in tests/tokens/known-weak-pairs.json. */
const COLORS_LOCKED = new Set(['azure-classic']);

let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
  server = await serve(ROOT);
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

test('the build is there', () => expect(scenes(ROOT).length).toBeGreaterThan(0));

for (const scene of scenes(ROOT))
  for (const { lang, dir } of LANGUAGES)
    test.concurrent(`${scene.name}, ${lang}`, async () => {
      const url = `/a11y-${scene.name}-${lang}`;
      server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${dir}"><meta name="viewport" content="width=device-width">${scene.html(lang)}</html>`);
      const problems: string[] = [];
      for (const size of SIZES) {
        const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
        await page.goto(server.url + url);
        await page.addScriptTag({ content: axe });
        for (const theme of THEMES) {
          const found = await page.evaluate(
            async ([mode, skipColor]) => {
              document.documentElement.dataset['lzTheme'] = mode;
              const run = (globalThis as unknown as { axe: { run(o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
              const { violations } = await run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], rules: { 'color-contrast': { enabled: !skipColor } } });
              const wide = document.documentElement.scrollWidth > innerWidth;
              const title = document.querySelector('h1')!.getBoundingClientRect();
              const text = document.createRange();
              text.selectNodeContents(document.querySelector('h1')!);
              const words = text.getBoundingClientRect();
              const atStart = document.dir === 'rtl' ? Math.abs(words.right - title.right) < 2 : Math.abs(words.left - title.left) < 2;
              return [...violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`), ...(wide ? ['sideways scroll'] : []), ...(atStart ? [] : ['the title does not start at the reading side'])];
            },
            [theme, COLORS_LOCKED.has(theme)] as const,
          );
          problems.push(...found.map(f => `${theme} ${size.name}: ${f}`));
        }
        await page.close();
      }
      expect(problems).toEqual([]);
    });
