import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { contrastBetween, parseColor, writeColor } from '../../src/Lozema.React/color-picker/convert.ts';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* Any color, by pointer, keyboard and as a text, alone and from a field. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const APP = `
import { Field, LozemaProvider } from '@lozema/react';
import { ColorInput } from '@lozema/react/advanced-forms';
import { anyColor, ColorPicker } from '@lozema/react/color-picker';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const at = new URLSearchParams(location.search);
window.sent = []; window.settled = [];
const tokens = [{ name: 'accent', text: 'Main color' }, { name: 'danger-text', text: 'Danger' }];
function App() {
  const [color, setColor] = useState(at.get('value') ?? '#138296');
  const [recent, setRecent] = useState([]);
  const put = (next, valid) => { window.sent.push(next); window.valid = valid; setColor(next); };
  const settings = { canFade: at.has('fade'), tokens, recent, onCommit: one => { window.settled.push(one); setRecent(before => [one, ...before.filter(other => other !== one)]); } };
  return at.has('field')
    ? <Field label="Brand"><ColorInput value={color} onChange={put} presets={[{ value: '#ffda6a', text: 'Yellow' }]} picker={at.get('field') === 'any' ? anyColor(settings) : undefined} /></Field>
    : <ColorPicker value={color} onChange={put} presets={[{ value: '#ffda6a', text: 'Yellow' }]} against={{ value: at.get('against') ?? '#ffffff', text: 'white' }} {...settings} />;
}
createRoot(document.getElementById('app')).render(<LozemaProvider language={document.documentElement.lang}><main><h1>Color</h1><button id="before">Before</button><App /><button id="after">After</button></main></LozemaProvider>);`;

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

async function open(query = '', lang = 'en', settings: BrowserContextOptions = {}): Promise<Page> {
  const url = `/color-${lang}`;
  const sheets = ['core', 'advanced-forms', 'color-picker'].map(name => `<link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-${name}.css">`).join('');
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="azure-accessible"><head><title>Color</title><meta name="viewport" content="width=device-width">${sheets}</head><body><div id="app"></div></body></html>`);
  const page = await browser.newPage({ viewport: { width: 1000, height: 1100 }, reducedMotion: 'reduce', ...settings });
  await page.goto(server.url + url + query);
  await page.addScriptTag({ content: script });
  await page.locator('#after').waitFor();
  return page;
}

const sent = (page: Page) => page.evaluate(() => (globalThis as unknown as { sent: (string | null)[] }).sent.at(-1));
const settled = (page: Page) => page.evaluate(() => (globalThis as unknown as { settled: string[] }).settled);
const line = (page: Page, name: string) => page.getByRole('slider', { name });
const text = (page: Page) => page.getByRole('textbox', { name: 'Color value' });

describe('the notations', () => {
  test.for([
    ['#138296', '#138296'], ['138296', '#138296'], ['#FFF', '#ffffff'], ['rgb(19, 130, 150)', '#138296'], ['rgb(19 130 150 / 50%)', '#13829680'],
    ['rgba(19,130,150,.5)', '#13829680'], ['hsl(0 100% 50%)', '#ff0000'], ['hsl(-240, 100%, 50%)', '#00ff00'], ['rgb(100% 0% 0%)', '#ff0000'], ['#١٣٨٢٩٦', '#138296'], ['rgb(300 0 0)', '#ff0000'],
  ] as const)('%s is read as %s', ([typed, hex]) => {
    expect(writeColor(parseColor(typed)!)).toBe(hex);
  });
  test.for(['', 'teal', '#12345', 'rgb(1 2)', 'rgb(1 2 3 4 5)', 'hsl(a b c)', 'url(#1)', 'var(--x)'])('"%s" is none', typed => {
    expect(parseColor(typed)).toBeNull();
  });
  test('each color comes back from HEX and RGB as it was, and from HSL nearly so', () => {
    for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) {
      const color = { r, g, b, a: 1 };
      expect(parseColor(writeColor(color, 'hex'))).toEqual(color);
      expect(parseColor(writeColor(color, 'rgb'))).toEqual(color);
      const back = parseColor(writeColor(color, 'hsl'))!;
      expect(Math.max(Math.abs(back.r - r), Math.abs(back.g - g), Math.abs(back.b - b))).toBeLessThanOrEqual(3);
    }
  });
  test('the contrast is the one of WCAG, and a see-through color is laid on the background first', () => {
    const [black, white] = [parseColor('#000')!, parseColor('#fff')!];
    expect(contrastBetween(black, white)).toBeCloseTo(21, 5);
    expect(contrastBetween(parseColor('#767676')!, white)).toBeCloseTo(4.54, 2);
    expect(contrastBetween({ ...black, a: 0 }, white)).toBe(1);
  });
});

describe('the panel', () => {
  test('all three notations show the same color, and each one can be typed or pasted', async () => {
    const page = await open();
    expect(await text(page).inputValue()).toBe('#138296');
    await page.getByRole('radio', { name: 'RGB' }).click();
    expect(await text(page).inputValue()).toBe('rgb(19 130 150)');
    await page.getByRole('radio', { name: 'HSL' }).click();
    expect(await text(page).inputValue()).toBe('hsl(189 78% 33%)');
    await text(page).fill('rgb(255, 0, 0)');
    expect(await sent(page)).toBe('#ff0000');
    await text(page).blur();
    expect(await text(page).inputValue()).toBe('hsl(0 100% 50%)');
    await page.close();
  });
  test('a wrong value says so when the field is left, and the color stays', async () => {
    const page = await open();
    await text(page).fill('teal');
    expect(await page.locator('.lz-field-error').count()).toBe(0);
    await text(page).blur();
    await page.locator('.lz-field-error').waitFor();
    expect(await sent(page)).toBeUndefined();
    await page.close();
  });
  test('everything can be done with the keyboard, and a gray keeps its hue', async () => {
    const page = await open('?value=%23ff0000');
    await line(page, 'Hue').focus();
    await page.keyboard.press('ArrowRight');
    expect(await sent(page)).toBe('#ff0400');
    expect(await line(page, 'Hue').getAttribute('aria-valuetext')).toBe('1°');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Home');
    expect(await sent(page)).toBe('#ffffff');
    await page.keyboard.press('End');
    expect(await sent(page)).toBe('#ff0400');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Home');
    expect(await sent(page)).toBe('#000000');
    await page.keyboard.press('End');
    expect(await sent(page)).toBe('#ff0400');
    /* One for each line that was left. */
    expect(await settled(page)).toEqual(['#ff0400', '#ff0400']);
    await page.close();
  });
  test('the pointer: the field in both directions, and one color in the end', async () => {
    for (const lang of ['en', 'ar']) {
      const page = await open('?value=%23ff0000', lang);
      const box = (await page.locator('.lz-color-field').boundingBox())!;
      /* White lies where reading starts. */
      const start = lang === 'ar' ? box.x + box.width - 1 : box.x + 1;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(start, box.y - 20, { steps: 4 });
      await page.mouse.up();
      const last = parseColor((await sent(page))!)!;
      expect(Math.min(last.r, last.g, last.b)).toBeGreaterThan(248);
      expect(await settled(page)).toHaveLength(1);
      await page.close();
    }
  });
  test('opacity only with `canFade`', async () => {
    const plain = await open();
    expect(await line(plain, 'Opacity').count()).toBe(0);
    await text(plain).fill('#13829680');
    expect(await sent(plain)).toBe('#138296');
    await plain.close();
    const page = await open('?fade');
    await line(page, 'Opacity').focus();
    await page.keyboard.press('ArrowLeft');
    expect(await sent(page)).toBe('#138296fc');
    await page.close();
  });
  test('the contrast has its number and says what it is enough for', async () => {
    for (const [color, words] of [['#000000', '21:1. Enough for all text'], ['#767676', '4.5:1. Enough for text.'], ['#777777', '4.4:1. Enough for large'], ['#ffda6a', '1.3:1. Not enough']]) {
      const page = await open(`?value=${encodeURIComponent(color!)}`);
      expect((await page.locator('.lz-color-contrast').textContent())!.replace(/[\u2066-\u2069]/g, '')).toContain(`Contrast on white: ${words}`);
      await page.close();
    }
  });
  test('a color of the theme stays one when the theme changes', async () => {
    const page = await open();
    await page.getByRole('button', { name: 'Main color' }).first().click();
    expect(await sent(page)).toBe('var(--lozema-accent)');
    const before = await text(page).inputValue();
    await page.evaluate(() => { document.documentElement.dataset.lzTheme = 'haly-red'; });
    await expect.poll(() => text(page).inputValue()).not.toBe(before);
    expect(await sent(page)).toBe('var(--lozema-accent)');
    expect(await page.getByRole('button', { name: 'Main color' }).first().getAttribute('aria-pressed')).toBe('true');
    await page.close();
  });
  test('ready colors and those used before can be chosen', async () => {
    const page = await open();
    await page.getByRole('button', { name: 'Yellow' }).click();
    expect(await sent(page)).toBe('#ffda6a');
    expect(await settled(page)).toEqual(['#ffda6a']);
    await page.getByRole('group', { name: 'Used before' }).getByRole('button').click();
    expect(await settled(page)).toEqual(['#ffda6a', '#ffda6a']);
    await page.close();
  });
  test('no fault for assistive technology, in Arabic, on a phone and in a dark theme', async () => {
    for (const [query, lang, size] of [['?fade', 'ar', { viewport: { width: 360, height: 780 } }], ['?fade&dark', 'en', {}]] as const) {
      const page = await open(query, lang, size);
      if (query.includes('dark')) await page.evaluate(() => { document.documentElement.dataset.lzTheme = 'azure-dark'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      await page.evaluate(axe);
      expect(await page.evaluate(async () => ((await (globalThis as unknown as { axe: { run: (part: string) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run('.lz-color')).violations.map(one => `${one.id}: ${one.nodes.map(node => node.html).join(' ')}`)))).toEqual([]);
      await page.close();
    }
  });
});

describe('from a field', () => {
  test('without `picker` only the ready colors open', async () => {
    const page = await open('?field=ready');
    await page.locator('.lz-combo-end button').click();
    expect(await page.locator('.lz-color').count()).toBe(0);
    expect(await page.locator('.lz-swatches button').count()).toBe(1);
    await page.close();
  });
  test('any notation can be typed, and a color of the theme shows its name', async () => {
    const page = await open('?field=any&fade');
    const field = page.getByRole('textbox', { name: 'Brand' });
    await field.fill('rgb(19 130 150 / 50%)');
    expect(await sent(page)).toBe('#13829680');
    await field.blur();
    expect(await field.inputValue()).toBe('#13829680');
    await page.locator('.lz-combo-end button').click();
    await page.getByRole('button', { name: 'Danger' }).first().click();
    expect(await field.inputValue()).toBe('Danger');
    await page.keyboard.press('Escape');
    expect(await page.locator('.lz-color').count()).toBe(0);
    expect(await page.locator('.lz-field-error').count()).toBe(0);
    expect(await page.locator('.lz-combo-end button').evaluate(one => one === document.activeElement)).toBe(true);
    await page.close();
  });
  test('a color that was moved to and left with Escape is settled on', async () => {
    const page = await open('?field=any');
    await page.locator('.lz-combo-end button').click();
    await line(page, 'Brightness').focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Escape');
    expect(await settled(page)).toHaveLength(1);
    await page.close();
  });
});
