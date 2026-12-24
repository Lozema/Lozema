import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { parts } from '../../docs/library/site/catalog.mjs';
import { codeOf } from '../../docs/library/site/make.mjs';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { underlines } from '../lib/underlines.mjs';

/* IM-06.1. Every component that an application can import has a page with a live example, its code, every theme and its tests. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await launch();
  server = await serve(path.join(ROOT, 'docs/library/dist/site'));
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

test('no component is without a page', () => {
  const components = ['index.ts', 'content/content.ts', 'charts/charts.ts', 'advanced-forms/advanced-forms.ts'].flatMap(file =>
    [...fs.readFileSync(path.join(ROOT, 'src/Lozema.React', file), 'utf8').matchAll(/^export \{ (.*) \} from/gm)].flatMap(line => line[1]!.split(', ').map(name => name.split(' as ').at(-1)!)).filter(name => /^[A-Z]/.test(name)));
  const named = new Set(parts.map(part => part.name));
  expect(components.length).toBeGreaterThan(60);
  expect(components.filter(name => !named.has(name))).toEqual([]);
  expect(named.size).toBe(parts.length);
});

test('the code on every page can be used as it stands', () => {
  const samples = fs.readFileSync(path.join(ROOT, 'docs/library/site/samples.tsx'), 'utf8');
  /* The files stand beside the examples, so that their imports are found. */
  const folder = path.join(ROOT, 'docs/library/dist/code');
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });
  const files = new Map(parts.filter(part => part.group.id !== 'frame' && part.name !== 'Colors').flatMap(part => (['ar', 'en'] as const).map(lang => [`${part.name}-${lang}.tsx`, codeOf(samples, part.name, lang)!])));
  for (const [name, code] of files) fs.writeFileSync(path.join(folder, name), code);
  fs.writeFileSync(path.join(folder, 'tsconfig.json'), JSON.stringify({ extends: '../../../../tsconfig.json', include: ['*.tsx'], exclude: [] }));
  const wrong = spawnSync(path.join(ROOT, 'node_modules/.bin/tsc'), ['-p', folder], { encoding: 'utf8' });
  expect(files.size).toBeGreaterThan(150);
  expect([wrong.stdout, wrong.status]).toEqual(['', 0]);
  expect([...files.values()].filter(code => /\bt\(|\bL\./.test(code))).toEqual([]);
});

/* The pages are many by now. In groups they are opened beside each other. */
const GROUPS = Array.from({ length: 12 }, (_, group) => group);

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  describe.concurrent.each(GROUPS)('pages %#', group => {
    test('every page shows its example in every theme and has no accessibility fault', async () => {
      const problems: string[] = [];
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      let at = '';
      page.on('pageerror', error => problems.push(`${at}: ${error.message}`));
      page.on('response', response => { if (response.status() >= 400) problems.push(`${at}: ${response.url()} is missing`); });
      for (const { name } of [{ name: 'index' }, ...parts].filter((_, index) => index % GROUPS.length === group)) {
        at = name;
        await page.setViewportSize({ width: 1300, height: 800 });
        await page.goto(`${server.url}/${lang}/${name}.html`);
        if (name !== 'index') await page.locator('.site-live > *').first().waitFor({ state: 'attached' });
        await page.addScriptTag({ content: axe });
        const look = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        const found = await page.evaluate(async () => {
          const { run } = (globalThis as unknown as { axe: { run(c: object, o: object): Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
          const { violations } = await run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
          return violations.map(one => `${one.id}: ${one.nodes.map(node => node.target.join(' ')).join(', ')}`);
        });
        if (await look()) found.push('sideways at 1300');
        found.push(...(await underlines(page)).map(one => `underlined: ${one}`));
        await page.setViewportSize({ width: 320, height: 700 });
        if (await look()) found.push('sideways at 320');
        if (name !== 'index') {
          const counts = await page.evaluate(() => [document.querySelectorAll('.site-themes [data-lz-theme]').length, document.querySelectorAll('.site-themes [data-lz-theme] > *').length >= 7, document.querySelector('.site-code')!.textContent!.length > 20, document.querySelectorAll('[aria-labelledby="tests"] li').length > 0]);
          if (JSON.stringify(counts) !== '[7,true,true,true]') found.push(`parts of the page: ${JSON.stringify(counts)}`);
        }
        problems.push(...found.map(one => `${name}: ${one}`));
      }
      await page.close();
      expect(problems).toEqual([]);
    }, 180_000);
  });

  test('the search finds a component by its name in either language or in the code, and the language can be changed there', async () => {
    const page = await browser.newPage({ viewport: { width: 1300, height: 800 } });
    for (const typed of ['النافذة', 'Dialog', 'ConfirmDialog']) {
      await page.goto(`${server.url}/${lang}/index.html`);
      await page.keyboard.press('Control+k');
      await page.getByRole('combobox').fill(typed);
      await page.getByRole('option').first().waitFor();
      const target = typed === 'ConfirmDialog' ? 'ConfirmDialog' : 'Dialog';
      await page.keyboard.press('Enter');
      await page.waitForURL(`**/${lang}/${target}.html`);
    }
    const other = lang === 'ar' ? 'en' : 'ar';
    await page.locator('[popovertarget="languages"]').click();
    await page.locator(`#languages [lang="${other}"]`).click();
    await page.waitForURL(`**/${other}/ConfirmDialog.html`);
    await page.close();
  });
});
