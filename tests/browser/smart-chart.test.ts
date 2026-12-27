import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-54: a chart from what the server says about a list. */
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
  const open = async (scene = '', width = 1100) => {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/SmartChart.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('.lz-explorer').first().waitFor();
    return page;
  };
  const options = (page: Page, at: number) => page.locator('.lz-explorer-fields select').nth(at).locator('option').allTextContents();
  /** The numbers of the chart as its table says them. */
  const values = async (page: Page) => (await page.locator('.lz-explorer table tbody td').allTextContents()).map(text => Number(text.replace(/[^\d.]/g, '')));
  const total = async (page: Page) => (await values(page)).reduce((sum, one) => sum + one, 0);
  const inTable = async (page: Page) => Number(/(\d+)\D*$/.exec((await page.locator('.lz-pager output').textContent())!)![1]);

  test('what is offered comes from the server, and a price is never added up', async ({ expect }) => {
    const page = await open();
    expect(await options(page, 0)).toEqual(lang === 'ar'
      ? ['عدد السجلات', 'متوسط السعر', 'المخزون', 'متوسط المخزون']
      : ['Number of records', 'Average of Price', 'Stock', 'Average of Stock']);
    expect(await options(page, 1)).toEqual(lang === 'ar'
      ? ['المجموعة', 'الحالة', 'يُباع منذ، بالشهر', 'يُباع منذ، باليوم', 'في المتجر']
      : ['Group', 'State', 'Sold since, by month', 'Sold since, by day', 'In the shop']);
    await page.close();
  });

  test('its numbers are those of the table, also after a filter', async ({ expect }) => {
    const page = await open('table');
    await expect.poll(() => total(page)).toBe(42);
    expect(await inTable(page)).toBe(42);
    await page.locator('.lz-filter-set input').first().fill(t('كرسي', 'chair'));
    await expect.poll(() => inTable(page)).toBe(7);
    await expect.poll(() => total(page)).toBe(7);
    await page.close();
  });

  test('currency, digits and names come from the description', async ({ expect }) => {
    const page = await open('money');
    await page.locator('.lz-explorer table').first().waitFor({ state: 'attached' });
    const cells = await page.locator('.lz-explorer table tbody td').allTextContents();
    expect(cells.length).toBe(3);
    expect(cells.every(text => /\d\.\d\d/.test(text) && text.includes(t('ر.س', 'SAR')))).toBe(true);
    expect((await page.locator('.lz-explorer table tbody th').allTextContents()).toSorted()).toEqual([t('متاح', 'On sale'), t('مسودة', 'Draft'), t('متوقف', 'Stopped')].toSorted());
    await page.close();
  });

  test('a date divides by month in its order, and its day does not divide it again', async ({ expect }) => {
    const page = await open('time');
    await page.locator('.lz-explorer table').first().waitFor({ state: 'attached' });
    const months = await page.locator('.lz-explorer table tbody th').allTextContents();
    expect(months.length).toBe(12);
    expect([months[0], months[11]]).toEqual([t('يناير 2026', 'January 2026'), t('ديسمبر 2026', 'December 2026')]);
    expect(await options(page, 2)).toEqual(lang === 'ar' ? ['بلا تقسيم', 'المجموعة', 'الحالة', 'في المتجر'] : ['Not divided', 'Group', 'State', 'In the shop']);
    await page.close();
  });

  test('a failure can be tried again, and it fits 320 pixels', async ({ expect }) => {
    const page = await open('failed', 320);
    await page.locator('.lz-callout').getByRole('button').waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.close();
  });
});
