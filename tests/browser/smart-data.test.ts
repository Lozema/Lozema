import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-52 and CX-53: a list from what the server says about it, as a table and as a list. */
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
  const open = async (part: 'SmartTable' | 'SmartList' | 'SmartFilters' | 'SmartCards', scene = '', width = 1100) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/${part}.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('[data-stage] > *').first().waitFor();
    return page;
  };
  const cells = (page: Page, column: number) => page.locator(`tbody tr > :nth-child(${column})`).allTextContents();
  const button = (page: Page, ar: string, en: string) => page.getByRole('button', { name: t(ar, en), exact: true });
  /* The Arabic sign of the riyal has a full stop too. */
  const numbers = (texts: string[]) => texts.map(text => Number(/[\d,]+(?:\.\d+)?/.exec(text)![0].replaceAll(',', '')));

  test('the columns, their names, formats and first order come from the server', async ({ expect }) => {
    const page = await open('SmartTable');
    await page.locator('tbody tr').first().waitFor();
    expect(await page.locator('thead th').allTextContents()).toEqual(lang === 'ar'
      ? ['المنتج', 'المجموعة', 'الحالة', 'السعر', 'المخزون', 'يُباع منذ', 'في المتجر']
      : ['Product', 'Group', 'State', 'Price', 'Stock', 'Sold since', 'In the shop']);
    expect((await cells(page, 4)).every(text => /[\d,]+\.\d\d/.test(text))).toBe(true);
    expect((await cells(page, 7)).every(text => [t('نعم', 'Yes'), t('لا', 'No')].includes(text))).toBe(true);
    /* The newest first, as the server says. */
    const days = (await cells(page, 6)).map(text => text.split('/').toReversed().join('-'));
    expect(days).toEqual(days.toSorted().toReversed());
    expect(await page.locator('tbody th a, tbody td:first-child a').first().getAttribute('href')).toMatch(/^#product-\d+$/);
    expect(await page.locator('.lz-pager output').textContent()).toContain('42');
    /* The server does not let people sort by this one. */
    expect(await page.locator('thead th').last().getByRole('button').count()).toBe(0);
    await page.close();
  });

  test('order, search and pages ask the server again, and nothing found can be undone', async ({ expect }) => {
    const page = await open('SmartTable');
    await page.locator('thead').getByRole('button', { name: t('السعر', 'Price') }).click();
    await page.locator('th[aria-sort=ascending]').waitFor();
    await expect.poll(async () => numbers(await cells(page, 4))).toEqual(numbers(await cells(page, 4)).toSorted((a, b) => a - b));
    await button(page, 'الصفحة التالية', 'Next page').click();
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toContain('9–16');
    const search = page.getByPlaceholder(t('اسم المنتج', 'Name of the product'));
    await search.fill(t('كرسي', 'chair'));
    /* A new question starts at its first page. */
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/1–7 \S+ 7/);
    await search.fill('zzz');
    await page.locator('.lz-empty').waitFor();
    expect(await page.locator('.lz-pager').count()).toBe(0);
    await page.locator('.lz-empty').getByRole('button').click();
    await expect.poll(() => page.locator('tbody tr').count()).toBe(8);
    expect(await search.inputValue()).toBe('');
    await page.close();
  });

  test('the filters that the server offers narrow the list', async ({ expect }) => {
    const page = await open('SmartTable');
    /* The two that it puts first. The others wait behind the button. */
    expect(await page.locator('.lz-filter-button').count()).toBe(2);
    await page.locator('.lz-filter-button').nth(1).click();
    await page.getByRole('dialog').getByRole('combobox', { name: t('القيمة', 'Value') }).click();
    await page.getByRole('option', { name: t('متوقف', 'Stopped') }).click();
    /* The open list lies over the button. */
    await page.keyboard.press('Tab');
    await button(page, 'تطبيق', 'Apply').click();
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/1–4 \S+ 4/);
    expect(new Set(await cells(page, 3))).toEqual(new Set([t('متوقف', 'Stopped')]));
    await page.close();
  });

  test('a view keeps order, filters and columns, says when it is changed, and can be saved', async ({ expect }) => {
    const page = await open('SmartTable');
    const views = page.getByRole('button', { name: new RegExp(`^${t('طرق العرض', 'Views')}`) });
    await views.click();
    await page.getByRole('menuitemradio', { name: t('قارب على النفاد', 'Nearly sold out') }).click();
    await expect.poll(async () => numbers(await cells(page, 5)).every(stock => stock < 20)).toBe(true);
    expect(await views.textContent()).toContain(t('قارب على النفاد', 'Nearly sold out'));
    const plain = await views.textContent();
    await button(page, 'الأعمدة', 'Columns').click();
    await page.getByRole('dialog').getByLabel(t('المجموعة', 'Group'), { exact: true }).uncheck();
    await expect.poll(() => page.locator('thead th').count()).toBe(6);
    /* The column that names the record cannot go. */
    expect(await page.getByRole('dialog').getByLabel(t('المنتج', 'Product'), { exact: true }).isDisabled()).toBe(true);
    await page.keyboard.press('Escape');
    expect(await views.textContent()).not.toBe(plain);
    await views.click();
    await page.getByRole('menuitem', { name: t('حفظ', 'Save') }).first().click();
    await expect.poll(() => views.textContent()).toBe(plain);
    await views.click();
    await page.getByRole('menuitemradio').first().click();
    await expect.poll(() => page.locator('thead th').count()).toBe(7);
    await views.click();
    await page.getByRole('menuitemradio', { name: t('قارب على النفاد', 'Nearly sold out') }).click();
    await expect.poll(() => page.locator('thead th').count()).toBe(6);
    await page.close();
  });

  test('a view that asks for more than the reader may see says so', async ({ expect }) => {
    const page = await open('SmartTable', 'partial');
    expect(await page.locator('.lz-callout').textContent()).toContain(t('هذا العرض ناقص', 'This view is not complete'));
    await expect.poll(() => page.locator('tbody tr').count()).toBe(4);
    await page.close();
  });

  test('a late answer is never shown, and the address keeps what is asked', async ({ expect }) => {
    const page = await open('SmartTable', 'address');
    const search = page.locator('.lz-filter-set input').first();
    await search.fill(t('ك', 'c'));
    await expect.poll(() => new URL(page.url()).searchParams.get('list')).toContain(t('ك', 'c'));
    await search.fill(t('كرسي', 'chair'));
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/1–5 \S+ 7/);
    await page.waitForTimeout(1100);
    expect(await page.locator('.lz-pager output').textContent()).toMatch(/1–5 \S+ 7/);
    await button(page, 'الصفحة التالية', 'Next page').click();
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/6–7 \S+ 7/);
    await page.reload();
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/6–7 \S+ 7/);
    expect(await search.inputValue()).toBe(t('كرسي', 'chair'));
    /* Back to the usual list leaves nothing in the address. */
    await search.fill('');
    await expect.poll(() => new URL(page.url()).search).toBe('');
    await page.close();
  });

  test('a failure says why and asks again, and an older page draws nothing wrong', async ({ expect }) => {
    const failed = await open('SmartTable', 'failed');
    await failed.locator('.lz-callout').getByRole('button').waitFor();
    expect(await failed.locator('.lz-callout').textContent()).toContain(t('الخادم لا يرد', 'The server does not answer'));
    await failed.close();
    const old = await open('SmartTable', 'too-new');
    expect([await old.locator('.lz-callout').count(), await old.locator('table').count()]).toEqual([1, 0]);
    await old.close();
  });

  test('the list says the same as the table, and sorts from a menu', async ({ expect }) => {
    const page = await open('SmartList');
    const first = page.locator('.lz-items > li').first();
    await first.waitFor();
    expect(await first.locator('.lz-items-text').textContent()).toMatch(new RegExp(t('المجموعة: .+ · المخزون: \\d+', 'Group: .+ · Stock: \\d+')));
    await button(page, 'الترتيب', 'Sort').click();
    await page.getByRole('menuitemradio', { name: t('السعر، تنازلي', 'Price, descending') }).click();
    const prices = async () => numbers(await page.locator('.lz-items > li .lz-num').allTextContents());
    await expect.poll(async () => { const all = await prices(); return all.length === 5 && all.every((price, at) => !at || price <= all[at - 1]!); }).toBe(true);
    expect((await prices())[0]).toBeGreaterThan(900);
    await page.close();
    const grouped = await open('SmartList', 'grouped');
    await grouped.locator('.lz-items-group').first().waitFor();
    expect(await grouped.locator('.lz-items-group > .lz-menu-title').allTextContents()).toEqual([t('مسودة', 'Draft'), t('متوقف', 'Stopped')]);
    await grouped.close();
  });

  test('the cards show the chosen fields with a badge, lead to the record, and follow search, order and pages', async ({ expect }) => {
    const page = await open('SmartCards');
    const cards = page.locator('.lz-smart-cards > li');
    await expect.poll(() => cards.count()).toBe(6);
    expect(await page.locator('.lz-smart-cards').getAttribute('aria-label')).toBe(t('المنتجات', 'Products'));
    expect(await cards.first().locator('dt').allTextContents()).toEqual(lang === 'ar' ? ['السعر', 'المخزون', 'يُباع منذ'] : ['Price', 'Stock', 'Sold since']);
    expect(await cards.first().getByRole('link').getAttribute('href')).toMatch(/^#product-\d+$/);
    expect(await cards.getByRole('heading', { level: 3 }).count()).toBe(6);
    await button(page, 'الترتيب', 'Sort').click();
    await page.getByRole('menuitemradio', { name: t('السعر، تصاعدي', 'Price, ascending') }).click();
    const prices = async () => numbers(await cards.locator('dl > div:first-child dd').allTextContents());
    await expect.poll(async () => { const all = await prices(); return all.length === 6 && all.every((price, at) => !at || price >= all[at - 1]!); }).toBe(true);
    await page.getByPlaceholder(t('اسم المنتج', 'Name of the product')).fill(t('كرسي', 'chair'));
    await expect.poll(() => page.locator('.lz-pager output').textContent()).toMatch(/1–6 \S+ 7/);
    await button(page, 'الصفحة التالية', 'Next page').click();
    await expect.poll(() => cards.count()).toBe(1);
    await page.close();
  });

  test('filters without a table narrow the chart beside them, and a condition that the reader may not use is said', async ({ expect }) => {
    const page = await open('SmartFilters');
    const chart = page.locator('.lz-chart').first();
    await chart.waitFor();
    expect(await page.locator('table').filter({ visible: true }).count()).toBe(0);
    const before = await chart.innerHTML();
    await page.getByPlaceholder(t('اسم المنتج', 'Name of the product')).fill(t('كرسي', 'chair'));
    await expect.poll(() => chart.innerHTML()).not.toBe(before);
    await page.close();
    const partial = await open('SmartFilters', 'partial');
    expect(await partial.locator('.lz-callout').textContent()).toContain(t('هذا العرض ناقص', 'This view is not complete'));
    await partial.close();
  });

  test.for(['SmartTable', 'SmartList', 'SmartFilters', 'SmartCards'] as const)('%s fits 320 pixels', async (part, { expect }) => {
    const page = await open(part, '', 320);
    await page.locator('[data-row], .lz-items > li, .lz-smart-cards > li, .lz-filter-set').first().waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.close();
  });
});
