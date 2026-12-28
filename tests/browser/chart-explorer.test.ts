import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-33: people choose what is counted and by what, and see it in a chart that does not mislead. */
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
  const open = async (scene = '', width = 1200) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/ChartExplorer.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('.lz-explorer').waitFor();
    return page;
  };
  const w = {
    measure: t('القيمة', 'Value'), by: t('حسب', 'By'), split: t('مقسّمة حسب', 'Divided by'), kind: t('شكل الرسم', 'Kind of chart'),
    donut: t('حلقة', 'Donut'), noSum: t('هذه القيمة لا تُجمع', 'cannot be added up'), noOrder: t('أسماء بلا تسلسل', 'names without one'),
  };
  const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
  const kinds = (page: Page) => field(page, w.kind).locator('option').evaluateAll(all => all.map(one => (one as HTMLOptionElement).value));
  const refused = (page: Page) => page.locator('.lz-explorer-refused li');
  const title = (page: Page) => page.locator('.lz-chart-head h3').textContent();
  const asked = (page: Page) => page.evaluate(() => performance.getEntriesByType('mark').map(one => one.name).filter(name => name.startsWith('explored')));

  test('only charts that suit are offered, and the others say why', async ({ expect: within }) => {
    const page = await open();
    await page.locator('.lz-explorer .lz-chart').waitFor();
    within(await title(page)).toBe(t('عدد الطلبات حسب المدينة', 'Number of orders by City'));
    within(await kinds(page)).toEqual(['', 'column', 'bar', 'donut']);
    within(await refused(page).filter({ hasText: w.noOrder }).count()).toBe(1);
    await field(page, w.kind).selectOption('donut');
    await page.locator('.lz-explorer .lz-ring').waitFor();

    /* An average has no whole, so the donut that was chosen goes, and the page says so. */
    await field(page, w.measure).selectOption('average');
    const why = page.locator('.lz-explorer > .lz-callout');
    await why.waitFor();
    within(await why.innerText()).toContain(w.donut);
    within(await why.innerText()).toContain(w.noSum);
    within(await page.locator('.lz-explorer .lz-ring').count()).toBe(0);
    within(await kinds(page)).not.toContain('donut');
    /* The choice is kept, so the donut is back with a value that suits it. */
    await field(page, w.measure).selectOption('amount');
    await page.locator('.lz-explorer .lz-ring').waitFor();
    within(await why.count()).toBe(0);
    await page.close();
  });

  test('two divisions, and two that are the same change places', async ({ expect: within }) => {
    const page = await open();
    await field(page, w.split).selectOption('month');
    await page.getByRole('heading', { name: t('عدد الطلبات حسب المدينة والشهر', 'Number of orders by City and Month') }).waitFor();
    within(await kinds(page)).toEqual(['', 'column', 'bar', 'stacked', 'heatmap']);
    await field(page, w.by).selectOption('month');
    within([await field(page, w.by).inputValue(), await field(page, w.split).inputValue()]).toEqual(['month', 'city']);
    await within.poll(() => kinds(page)).toEqual(['', 'column', 'line', 'stacked', 'heatmap']);
    await field(page, w.kind).selectOption('heatmap');
    await page.locator('.lz-heat').waitFor();
    within(await page.locator('.lz-heat tbody tr').count()).toBe(4);
    await page.close();
  });

  test('one question for each value and division, and none for another kind', async ({ expect: within }) => {
    const page = await open('divided');
    await page.locator('.lz-heat').waitFor();
    within(await asked(page)).toEqual(['explored orders day city']);
    await field(page, w.kind).selectOption('line');
    await page.locator('.lz-chart-plot').waitFor();
    within(await asked(page)).toHaveLength(1);
    await field(page, w.split).selectOption('');
    await within.poll(() => asked(page)).toEqual(['explored orders day city', 'explored orders day null']);
    await page.close();
  });

  test('without an answer it says so, and trying again keeps the focus', async ({ expect: within }) => {
    const page = await open('failed');
    const again = page.locator('.lz-explorer > .lz-callout button');
    await again.click();
    await again.waitFor();
    within(await page.evaluate(() => document.activeElement?.className)).toBe('lz-explorer');
    await page.close();
  });

  test('on a phone nothing goes beyond the screen, and the table has every number', async ({ expect: within }) => {
    const page = await open('', 360);
    await page.locator('.lz-explorer .lz-chart').waitFor();
    within(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.locator('.lz-chart-tools .lz-seg label').last().click();
    within(await page.locator('.lz-explorer .lz-chart-data tbody tr').count()).toBe(3);
    await page.close();
  });
});
