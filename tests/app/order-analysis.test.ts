import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { LANGUAGES, open, sql } from './app.ts';
import { check } from './check.ts';

/* The page that analyses orders. Its orders belong to this file: all have a customer named by it, and the search keeps the others out. */
const W = {
  ar: { over: 'الطلبات عبر الوقت', customers: 'العملاء الأكثر طلبًا', orders: 'عدد الطلبات', list: 'الطلبات: ', failed: 'تعذر عرض هذا الجزء', again: 'إعادة المحاولة', none: 'لا توجد طلبات بهذه التصفية.' },
  en: { over: 'Orders over time', customers: 'Customers with the most orders', orders: 'Orders', list: 'Orders: ', failed: 'This part could not be shown', again: 'Try again', none: 'No orders match these filters.' },
};
let browser: Browser;
beforeAll(async () => {
  browser = await launch();
  sql(`WITH o AS (INSERT INTO "Orders" ("CustomerName", "OrderDate", "Status", "Payment", "Total", "InsertDate", "InsertUserId") VALUES
      ('Analysis A', '2026-02-10T09:00Z', 'done', 'card', 100, now(), 0), ('Analysis A', '2026-02-10T12:00Z', 'done', 'cash', 50, now(), 0), ('Analysis A', '2026-03-05T09:00Z', 'new', 'card', 25, now(), 0),
      ('Analysis B', '2026-02-20T09:00Z', 'done', 'card', 200, now(), 0), ('Analysis B', '2026-04-01T09:00Z', 'cancelled', 'card', 10, now(), 0)) SELECT 1`);
});
afterAll(async () => { await browser?.close(); });

const START = '/orders/analysis?q=Analysis';
/* A link to the list stands on each figure. The number is there when the figure does not wait any more. */
const figure = (page: Page, name: string) => page.locator('a.lz-kpi').filter({ has: page.getByText(name, { exact: true }) });
const orders = async (page: Page, name: string) => Number(await figure(page, name).locator('strong').innerText());
const inList = (page: Page, name: string, count: number) => page.getByRole('region', { name: `${name}${count}`, exact: true }).waitFor();

describe.each(LANGUAGES)('%s', lang => {
  const w = W[lang];

  test('a choice in one chart filters every other part, stands in the address, and Back takes it away', async () => {
    const page = await open(browser, `app-${lang}`, START);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await inList(page, w.list, 5);
    expect(await orders(page, w.orders)).toBe(5);
    const customers = page.getByRole('region', { name: w.customers });
    await customers.getByRole('button', { name: 'Analysis B' }).click();
    await inList(page, w.list, 2);
    await expect.poll(() => orders(page, w.orders)).toBe(2);
    expect(new URL(page.url()).searchParams.get('where')).toContain('Analysis B');
    /* Its own values stay, so that another one can be chosen. */
    expect(await customers.getByRole('button').count()).toBe(2);
    expect(await customers.getByRole('button', { name: 'Analysis B' }).getAttribute('aria-pressed')).toBe('true');

    /* The same address shows the same again. */
    await page.reload();
    await inList(page, w.list, 2);
    expect(await customers.getByRole('button', { name: 'Analysis B' }).getAttribute('aria-pressed')).toBe('true');
    await page.goBack();
    await inList(page, w.list, 5);
    await check(page, errors);
    await page.context().close();
  });

  test('a month opens into its days, with the same number, and leads to those orders in the list', async () => {
    const page = await open(browser, `app-${lang}`, START);
    await inList(page, w.list, 5);
    const over = page.getByRole('region', { name: w.over });
    const reading = over.getByRole('slider');
    await reading.focus();
    /* February is the first of three months. */
    await page.keyboard.press('Home');
    expect(await reading.getAttribute('aria-valuetext')).toMatch(/2026.*3$/);
    await page.keyboard.press('Enter');
    await inList(page, w.list, 3);
    expect(Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({ from: '2026-02-01', to: '2026-02-28' });
    await expect.poll(() => reading.getAttribute('max')).toBe('10');
    await figure(page, w.orders).click();
    await page.waitForURL(/\/orders\?/);
    await page.locator('.slick-row').first().waitFor();
    expect(await page.locator('.slick-row').count()).toBe(3);
    await page.context().close();
  });

  test('a slow part does not hold the others, and one that fails can be asked again', async () => {
    const page = await open(browser, `app-${lang}`, '/account/profile');
    let isBroken = true;
    let release = () => {};
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/Sales/OrderAnalysis/Times', async route => { await held; await route.continue(); });
    await page.route('**/Sales/Order/Sum', route => (isBroken ? route.abort() : route.continue()));
    await page.goto(START);
    await inList(page, w.list, 5);
    await page.getByRole('region', { name: w.customers }).getByRole('button', { name: 'Analysis A' }).waitFor();
    expect(await page.getByRole('region', { name: w.over }).getByRole('slider').count()).toBe(0);
    await page.getByText(w.failed).waitFor();
    isBroken = false;
    await page.getByRole('button', { name: w.again }).click();
    await expect.poll(() => orders(page, w.orders)).toBe(5);
    release();
    await page.getByRole('region', { name: w.over }).getByRole('slider').waitFor();
    await page.context().close();
  });

  test('without orders each part says so', async () => {
    const page = await open(browser, `app-${lang}`, '/orders/analysis?q=NobodyAtAll');
    await inList(page, w.list, 0);
    await expect.poll(() => page.locator('section').filter({ hasText: w.none }).count()).toBe(3);
    await page.context().close();
  });
});
