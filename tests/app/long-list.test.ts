import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { LANGUAGES, open, sql } from './app.ts';

let browser: Browser;
const COUNT = 1050;
beforeAll(async () => {
  browser = await launch();
  /* Many at the same moment and of the same kind, so that no chosen order alone tells one from the other. */
  sql(`WITH added AS (INSERT INTO "StockMovements" ("Time", "Kind", "ProductId", "ProductCode", "ProductName", "WarehouseId", "OnHandChange", "ReservedChange", "OnHandAfter", "ReservedAfter")
    SELECT timestamptz '2026-01-05 09:00Z' + (n / 300) * interval '1 day', CASE n % 2 WHEN 0 THEN 'receipt' ELSE 'count' END, 999999, 'ZL-100200', 'صنف بحركات كثيرة', (SELECT min("WarehouseId") FROM "Warehouses"), 1, 0, n, 0
    FROM generate_series(1, ${COUNT}) n RETURNING 1) SELECT count(*) FROM added`);
});
afterAll(async () => { await browser?.close(); });

/* IM-04.4, long lists. */
test.each(LANGUAGES)('the stock movements follow while a person scrolls, each one once: %s', async lang => {
  const page = await open(browser, `app-${lang}`, '/account/profile');
  const seen: number[] = [];
  let asked = 0;
  page.on('response', async response => {
    if (!response.url().endsWith('/Inventory/StockMovement/List')) return;
    asked++;
    seen.push(...((await response.json()) as { Entities: { MovementId: number }[] }).Entities.map(one => one.MovementId));
  });
  await page.goto('/stock-movements?q=ZL-100200');
  const bar = page.locator('.lz-grid-more');
  const said = (shown: string) => (lang === 'ar' ? `المعروض ${shown} من 1,050` : `${shown} of 1,050 shown`);
  await bar.getByText(said('200')).waitFor();
  expect(asked).toBe(1);

  /* Another order starts again at its beginning. */
  seen.length = 0;
  await page.locator('.slick-header-column').nth(1).click();
  await expect.poll(() => seen.length).toBe(200);
  const list = page.locator('.slick-viewport.sg-body').first();
  await expect.poll(async () => {
    await list.evaluate(view => { view.scrollTop = view.scrollHeight; });
    return bar.innerText();
  }, { timeout: 20_000 }).toContain(said('1,050'));
  /* The page may read an answer before the test does. */
  await expect.poll(() => seen.length).toBe(COUNT);
  expect(new Set(seen).size).toBe(COUNT);
  /* The other lists keep the number of rows for each page that the reader chose. */
  expect(await page.evaluate(() => localStorage.getItem('lozema-page-size'))).toBeNull();
  await page.context().close();
});
