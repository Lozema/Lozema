import fs from 'node:fs/promises';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { LANGUAGES, open, sql } from './app.ts';
import { check } from './check.ts';

/* LZ-ADM-13 in the application: choose a report, arrange it, keep it as a view, open the view again, and take the file. */
const words = {
  ar: { measure: 'القيمة', by: 'حسب', split: 'مقسّمة حسب', kind: 'شكل الرسم', noSum: 'هذه القيمة لا تُجمع', products: 'مبيعات المنتجات', period: 'الفترة', rows: 'الصفوف', second: 'ثم حسب', across: 'الأعمدة', sum: 'القيم', cancelled: 'مع الطلبات الملغاة', views: /^طرق العرض/, saveAs: 'حفظ كعرض جديد', name: 'اسم العرض', save: 'حفظ', download: 'تنزيل CSV', choose: 'اختر تاريخ البداية وتاريخ النهاية.' },
  en: { measure: 'Value', by: 'By', split: 'Divided by', kind: 'Kind of chart', noSum: 'cannot be added up', products: 'Product sales', period: 'Period', rows: 'Rows', second: 'Then by', across: 'Columns', sum: 'Values', cancelled: 'With cancelled orders', views: /^Views/, saveAs: 'Save as a new view', name: 'Name of the view', save: 'Save', download: 'Download CSV', choose: 'Choose a start date and an end date.' },
} as const;

let browser: Browser;
/* Other files make and cancel orders while this one counts. The orders of 2015 are its own. */
const YEAR = { from: '2015-01-01', to: '2015-12-31', sql: `"OrderDate" >= '2015-01-01Z' AND "OrderDate" < '2016-01-01Z'` };
beforeAll(async () => {
  browser = await launch();
  sql(`WITH p AS (SELECT "ProductId", row_number() OVER (ORDER BY "CategoryId") AS n FROM (SELECT DISTINCT ON ("CategoryId") "CategoryId", "ProductId" FROM "Products" WHERE "CategoryId" IS NOT NULL ORDER BY "CategoryId", "ProductId") q LIMIT 4),
    o AS (INSERT INTO "Orders" ("CustomerName", "OrderDate", "Status", "Payment", "Total", "InsertDate", "InsertUserId")
      SELECT 'Reports', timestamptz '2015-02-10T09:00Z' + n * interval '4 days', (ARRAY['done', 'done', 'packing', 'shipped', 'done', 'cancelled', 'new', 'shipped'])[1 + n % 8], 'card', 10 * n + 5, now(), 0 FROM generate_series(1, 30) n RETURNING "OrderId"),
    l AS (INSERT INTO "OrderLines" ("OrderId", "ProductId", "Quantity", "Price") SELECT "OrderId", "ProductId", n, 10 FROM o, p WHERE ("OrderId" + n) % 2 = 0) SELECT 1`);
});
afterAll(async () => { await browser?.close(); });

describe.each(LANGUAGES)('%s', lang => {
  const w = words[lang];
  const start = async (address: string) => {
    const page = await open(browser, `app-${lang}`, address);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    return { page, errors };
  };

  test('a report is arranged, saved, opened again and downloaded', async () => {
    const { page, errors } = await start(`/reports?report=Orders&period=OwnDays&from=${YEAR.from}&rows=Status`);
    const total = page.locator('tfoot td').last();
    const shown = async () => Number((await total.innerText()).replaceAll(/[^\d.]/g, ''));
    await page.getByText(w.choose).waitFor();
    await page.locator('.lz-pair input').nth(1).fill('31/12/2015');
    await page.locator('.lz-pair input').nth(1).press('Tab');
    /* The number of orders is what the database holds, with and without the cancelled ones. Drafts are no orders yet. */
    const [all, sold] = sql<[number, number]>(`SELECT json_build_array(count(*), count(*) FILTER (WHERE "Status" <> 'cancelled')) FROM "Orders" WHERE "Status" <> 'new' AND ${YEAR.sql}`);
    await expect.poll(async () => (await total.count()) && shown()).toBe(sold);
    await page.getByLabel(w.cancelled).check();
    await expect.poll(shown).toBe(all);

    await page.getByLabel(w.products).check();
    await page.getByLabel(w.rows, { exact: true }).selectOption('Month');
    await page.getByLabel(w.second).selectOption('');
    await page.getByLabel(w.across).selectOption('Category');
    await page.getByLabel(w.sum).selectOption('Quantity');
    await expect.poll(() => page.locator('thead th').count()).toBeGreaterThan(3);
    const before = await page.locator('.lz-pivot-table').innerText();

    await page.getByRole('button', { name: w.views }).click();
    await page.getByRole('menuitem', { name: w.saveAs }).click();
    await page.getByLabel(w.name).fill(`Quantities ${lang}`);
    await page.getByRole('dialog').getByRole('button', { name: w.save, exact: true }).click();
    await page.waitForURL(/[?&]view=\d+/);
    await page.goto(`/reports?view=${new URL(page.url()).searchParams.get('view')}`);
    await expect.poll(() => page.locator('.lz-pivot-table').innerText()).toBe(before);

    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: w.download }).click()]);
    const last = (await fs.readFile(await file.path(), 'utf8')).trim().split('\r\n').at(-1)!;
    expect(Number(last.split(',').at(-1))).toBe(await shown());
    await check(page, errors);
    await page.context().close();
  });

  /* CX-33. */
  test('the explorer counts what the database holds, says why a chart is not offered, and a saved chart opens the same', async () => {
    const { page, errors } = await start(`/reports?report=Explore&period=OwnDays&from=${YEAR.from}&to=${YEAR.to}`);
    const field = (name: string) => page.getByRole('combobox', { name, exact: true });
    const numbers = () => page.locator('.lz-explorer .lz-chart-data tbody td').allTextContents();
    await field(w.by).selectOption('Status');
    const stored = sql<number[]>(`SELECT json_agg(n ORDER BY n DESC) FROM (SELECT count(*) AS n FROM "Orders" WHERE "Status" NOT IN ('new', 'cancelled') AND ${YEAR.sql} GROUP BY "Status") q`);
    await expect.poll(async () => (await numbers()).map(one => Number(one.replaceAll(/[^\d.]/g, '')))).toEqual(stored);
    await field(w.measure).selectOption('Average');
    await page.getByText(w.noSum).first().waitFor();
    await field(w.measure).selectOption('Quantity');
    await field(w.by).selectOption('Month');
    await field(w.split).selectOption('Category');
    await field(w.kind).selectOption('heatmap');
    await page.locator('.lz-heat').waitFor();
    await expect.poll(() => page.locator('.lz-explorer [aria-busy="true"]').count()).toBe(0);
    const before = await page.locator('.lz-explorer').innerText();
    await check(page, errors);

    await page.getByRole('button', { name: w.views }).click();
    await page.getByRole('menuitem', { name: w.saveAs }).click();
    await page.getByLabel(w.name).fill(`Chart ${lang}`);
    await page.getByRole('dialog').getByRole('button', { name: w.save, exact: true }).click();
    await page.waitForURL(/[?&]view=\d+/);
    await page.goto(`/reports?view=${new URL(page.url()).searchParams.get('view')}`);
    await page.locator('.lz-heat').waitFor();
    await expect.poll(() => page.locator('.lz-explorer').innerText()).toBe(before);
    await page.context().close();
  });

  test('a wrong address opens the usual report', async () => {
    const { page, errors } = await start('/reports?report=x&period=x&rows=x&across=x&sum=x');
    await page.locator('tfoot').waitFor();
    expect(await page.getByLabel(w.rows, { exact: true }).inputValue()).toBe('Month');
    await page.getByLabel(w.period).selectOption('ThisYear');
    await page.waitForURL(/[?&]period=ThisYear/);
    await expect.poll(() => page.locator('tfoot').count()).toBe(1);
    await check(page, errors);
    await page.context().close();
  });
});
