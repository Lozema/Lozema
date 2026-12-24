import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';

/* TM-16.2: the tasks of an order, a product and a refund on their own pages. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const add = async (page: Page, Entity: object, Records: object[] = []): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity, Records })).TaskId;
const part = (page: Page) => page.locator('.record-tasks');

test('an order: a new task, a link to one that exists, and back from the task', async () => {
  const order = sql<number>('SELECT max("OrderId") FROM "Orders"');
  const page = await open(browser, 'app-ar', `/orders/${order}`);
  const errors = errorsOf(page);
  const other = await add(page, { Title: 'اتصال قديم بالعميل' });
  await part(page).getByRole('button', { name: 'مهمة جديدة' }).click();
  const form = page.locator('dialog[open]');
  await form.locator('input').first().fill('مراجعة عنوان الشحن');
  await page.keyboard.press('Enter');
  const made = part(page).locator('[data-task]', { hasText: 'مراجعة عنوان الشحن' });
  await made.waitFor();

  await part(page).getByRole('button', { name: 'ربط مهمة موجودة' }).click();
  await page.locator('dialog[open] [role="combobox"]').fill(`T-${other}`);
  await page.locator('[role="option"]', { hasText: 'اتصال قديم' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'ربط', exact: true }).click();
  await part(page).locator(`[data-task="${other}"]`).waitFor();
  await check(page, errors);

  await page.setViewportSize({ width: 1280, height: 760 });
  await part(page).locator(`[data-task="${other}"] a`).click();
  await page.locator('dialog[open]').getByRole('tab', { name: /سجلات مرتبطة/ }).click();
  await page.locator(`dialog[open] .task-records a[href$="/orders/${order}"]`).waitFor();
  await page.keyboard.press('Escape');

  await part(page).locator(`[data-task="${other}"] button`).last().click();
  await page.getByRole('menuitem', { name: 'فك الربط' }).click();
  await expect.poll(() => part(page).locator(`[data-task="${other}"]`).count()).toBe(0);
  await page.context().close();
}, 90_000);

test('a product counts only the tasks that the reader sees', async () => {
  const product = sql<number>('SELECT max("ProductId") FROM "Products"');
  const owner = await open(browser, 'app-ar', '/tasks/mine');
  const Records = [{ RecordType: 'Sales.Product', RecordId: String(product) }];
  await add(owner, { Title: 'خاصة عن المنتج' }, Records);
  const seen = await add(owner, { Title: 'للجميع عن المنتج', Visibility: 'company', DueDate: '2026-01-05' }, Records);
  const reader = await open(browser, 'app-en', `/products/${product}`);
  await part(reader).locator(`[data-task="${seen}"]`).waitFor();
  expect(await part(reader).locator('[data-task]').count()).toBe(1);
  expect(await part(reader).locator('.host-card-head').textContent()).toMatch(/Open: 1.*Overdue: 1/);
  await owner.goto(`/products/${product}`);
  await expect.poll(() => part(owner).locator('[data-task]').count()).toBe(2);
  await owner.context().close();
  await reader.context().close();
}, 60_000);

test('a refund has its tasks in the panel beside the list', async () => {
  /* With a product, as every order has: it stands first in the list that other tests open at the same time. */
  const order = sql<number>(`WITH made AS (INSERT INTO "Orders" ("CustomerName", "OrderDate", "Payment", "Total", "InsertDate", "InsertUserId") VALUES ('عميل الاسترداد', now(), 'card', 10, now(), 0) RETURNING "OrderId"),
    line AS (INSERT INTO "OrderLines" ("OrderId", "ProductId", "Quantity", "Price") SELECT "OrderId", (SELECT min("ProductId") FROM "Products"), 1, 10 FROM made)
    SELECT "OrderId" FROM made`);
  sql(`WITH made AS (INSERT INTO "OrderPayments" ("OrderId", "Method", "Amount", "PaidOn", "InsertDate", "InsertUserId") VALUES (${order}, 'card', 15, current_date, now(), 0) RETURNING 1) SELECT count(*) FROM made`);
  const refund = sql<number>(`WITH made AS (INSERT INTO "OrderRefunds" ("OrderId", "Amount", "Status", "RequestedDate", "RequestedUserId") VALUES (${order}, 5, 'requested', now(), 0) RETURNING "RefundId") SELECT "RefundId" FROM made`);
  const page = await open(browser, 'app-ar', `/refunds?refund=${refund}`);
  const errors = errorsOf(page);
  await part(page).waitFor();
  const id = await add(page, { Title: 'اتصال قبل رد المبلغ' }, [{ RecordType: 'Sales.Refund', RecordId: String(refund) }]);
  await page.reload();
  await part(page).locator(`[data-task="${id}"] a`).click();
  await page.locator('#task-Title').waitFor();
  await page.keyboard.press('Escape');
  await expect.poll(() => page.locator('#task-Title').count()).toBe(0);
  /* The refund stays open behind the task. */
  await part(page).locator(`[data-task="${id}"]`).waitFor();
  await check(page, errors);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.context().close();
}, 60_000);
