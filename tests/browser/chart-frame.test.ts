import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-18: one frame for every chart. */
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

/* Playwright's Firefox drops a press when several of its windows are pressed at the same moment, so there one page is used after the other. */
(engine === 'firefox' ? describe : describe.concurrent).each(['ar', 'en'] as const)('%s', lang => {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const open = async (scene = '', width = 900) => {
    const page = await browser.newPage({ viewport: { width, height: 700 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/ChartFrame.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('.lz-chart-inside .lz-chart').waitFor();
    return page;
  };
  const fill = (page: Page) => page.locator('.lz-chart-tools > .lz-btn-icon');
  const said = (page: Page) => page.locator('.lz-chart-inside > output');

  test('the switch shows the chart or its table', async ({ expect: within }) => {
    const page = await open();
    within(await page.locator('.lz-bars').isVisible()).toBe(true);
    within(await page.locator('.lz-chart-data').isVisible()).toBe(false);
    await page.getByRole('radio', { name: t('رسم', 'Chart') }).focus();
    await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight');
    await page.getByRole('table').waitFor();
    within(await page.locator('.lz-bars').isVisible()).toBe(false);
    within(await page.locator('.lz-chart-data > summary').isVisible()).toBe(false);
    within(await page.getByRole('row').count()).toBe(4);
    await page.close();
  });

  test('a step in and out is read out, with the focus on the way back', async ({ expect: within }) => {
    const page = await open();
    await page.getByRole('button', { name: t('الغربية', 'Western') }).focus();
    await page.keyboard.press('Enter');
    await page.locator('.lz-chart-back:focus').waitFor();
    within(await said(page).textContent()).toBe(t('المعروض الآن: الغربية', 'Now shown: Western'));
    within(await page.locator('.lz-bars > li').count()).toBe(3);
    within(await page.locator('.lz-chart-back').getAttribute('aria-label')).toContain(t('العودة إلى: كل المناطق', 'Back to: All regions'));
    await page.keyboard.press('Enter');
    await page.locator('.lz-chart-levels').waitFor({ state: 'detached' });
    within(await said(page).textContent()).toBe(t('المعروض الآن: كل المناطق', 'Now shown: All regions'));
    await page.locator('.lz-chart-inside:focus').waitFor();
    await page.close();
  });

  test('Escape leaves the full screen, the focus returns, and the chart is the same one', async ({ expect: within }) => {
    const page = await open('tools');
    const plot = page.locator('.lz-chart-inside svg[role=img]');
    const high = async () => (await plot.boundingBox())!.height;
    const before = await high();
    await page.locator('.lz-legend button').first().click();
    await fill(page).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('dialog').waitFor();
    within(await page.getByRole('button', { name: t('إنهاء ملء الشاشة', 'End full screen') }).evaluate(one => one === document.activeElement)).toBe(true);
    within(await high()).toBeGreaterThan(before + 100);
    const { width, height } = (await page.getByRole('dialog').boundingBox())!;
    within([width, height]).toEqual([900, 700]);
    /* The series that was hidden in the page is still hidden here. */
    within(await page.locator('dialog .lz-legend button').first().getAttribute('aria-pressed')).toBe('false');
    within(await page.locator('dialog .lz-dialog-body').evaluate(one => one.scrollHeight <= one.clientHeight)).toBe(true);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    within(await fill(page).evaluate(one => one === document.activeElement)).toBe(true);
    within(await page.locator('.lz-legend button').first().getAttribute('aria-pressed')).toBe('false');
    within(await high()).toBe(before);
    await page.close();
  });

  test('Back of the browser leads out one level, and a level can be chosen', async ({ expect: within }) => {
    const page = await open('levels');
    const area = page.locator('.lz-treemap-press').first();
    const levels = page.locator('.lz-chart-levels li');
    /* The scene goes in twice by itself. */
    await levels.nth(2).waitFor();
    within((await levels.allTextContents()).map(text => text.trim())).toEqual([t('كل الفئات', 'All categories'), t('المنزل', 'Home'), t('مستودع الرياض', 'Riyadh warehouse')]);
    /* Asked by the page itself: right after a new step the window of Firefox does not know yet that there is something to go back to. */
    await page.evaluate(() => { history.back(); });
    await levels.nth(2).waitFor({ state: 'detached' });
    within(await said(page).textContent()).toBe(t('المعروض الآن: المنزل', 'Now shown: Home'));
    await levels.first().getByRole('button').click();
    await page.locator('.lz-chart-levels').waitFor({ state: 'detached' });
    await area.click();
    await levels.nth(1).waitFor();
    await page.close();
  });

  test('a finger goes in, and everything stays inside a phone', async ({ expect: within }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${server.url}/${lang}/stage/ChartFrame.html#language=${lang}`);
    await page.getByRole('button', { name: t('الشرقية', 'Eastern') }).tap();
    await page.locator('.lz-chart-levels').waitFor();
    within(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await context.close();
  });
});

/* Every chart brings its table in the same way, so the switch works for each. A chart without a table has its numbers beside it, and no switch. */
test('the frame shows the table of every chart that has one', async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' });
  for (const name of ['LineChart', 'ColumnChart', 'BarChart', 'ComboChart', 'WaterfallChart', 'BulletChart', 'ScatterChart', 'SankeyChart', 'TreeMap', 'PolarChart']) {
    await page.goto(`${server.url}/en/stage/${name}.html#language=en`);
    const figure = page.locator('.lz-chart:has(> .lz-chart-data)').first();
    await figure.waitFor();
    /* The rules of the frame, on the chart as it stands on its own page. */
    await page.addStyleTag({ path: path.join(ROOT, 'src/Lozema.Core/dist/lozema-chart-frame.css') });
    const seen = await figure.evaluate(chart => {
      const frame = document.createElement('div');
      frame.className = 'lz-chart-inside';
      chart.replaceWith(frame);
      frame.append(chart);
      const table = chart.querySelector<HTMLDetailsElement>(':scope > .lz-chart-data')!;
      const shown = () => [...chart.children].filter(one => !one.classList.contains('lz-sr') && getComputedStyle(one).display !== 'none').map(one => one === table);
      frame.dataset['view'] = 'chart';
      const asChart = shown();
      frame.dataset['view'] = 'table';
      table.open = true;
      return { chart: asChart.length > 0 && !asChart.includes(true), table: shown() };
    });
    expect([name, seen]).toEqual([name, { chart: true, table: [true] }]);
  }
  await page.close();
});
