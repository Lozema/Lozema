import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-51: a form from what the server says about it. */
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
  const open = async (scene = '', width = 1000) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/SmartForm.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('[data-stage] > *').first().waitFor();
    return page;
  };
  const field = (page: Page, ar: string, en: string) => page.getByLabel(t(ar, en), { exact: false }).first();
  const save = (page: Page) => page.getByRole('button', { name: t('حفظ', 'Save'), exact: true });

  test('the fields stand in their sections, in the order of the server, with name, hint and limits', async ({ expect }) => {
    const page = await open();
    expect(await page.getByRole('heading').allTextContents()).toEqual([t('الأساسيات', 'Basics'), t('المتجر', 'Shop')]);
    expect(await page.locator('.lz-section').first().locator('.lz-field > label').allTextContents()).toEqual(lang === 'ar'
      ? ['الاسم (مطلوب)', 'المخزن (مطلوب)', 'السعر', 'يُباع منذ']
      : ['Name (required)', 'Warehouse (required)', 'Price', 'Sold since']);
    const price = field(page, 'السعر', 'Price');
    expect(await price.inputValue()).toBe('350');
    const hint = (await price.getAttribute('aria-describedby'))!;
    expect(await page.locator(`[id="${hint}"]`).textContent()).toContain('9,999');
    /* Who may not change it can still reach and copy it. */
    const code = field(page, 'الرمز', 'Code');
    expect(await code.evaluate(one => [(one as HTMLInputElement).readOnly, (one as HTMLInputElement).disabled])).toEqual([true, false]);
    await page.close();
  });

  test('a save with errors sends nothing, lists them with the way to each field, and goes on when they are gone', async ({ expect }) => {
    const page = await open();
    const name = field(page, 'الاسم', 'Name');
    await name.fill('  ');
    /* No error before somebody saves. */
    expect(await page.locator('.lz-field-error').count()).toBe(0);
    await field(page, 'السعر', 'Price').fill('12x');
    await save(page).click();
    const list = page.locator('.lz-errors');
    await list.locator(':scope:focus').waitFor().catch(() => {});
    expect(await list.getByRole('link').allTextContents()).toEqual([t('الاسم: هذا الحقل مطلوب', 'Name: This field is required'), t('السعر: اكتب رقمًا، مثل 12', 'Price: Enter a number, like 12')]);
    await list.getByRole('link').first().click();
    expect(await name.evaluate(one => one === document.activeElement)).toBe(true);
    await name.fill(t('طاولة', 'Table'));
    await field(page, 'السعر', 'Price').fill('10.555');
    await save(page).click();
    expect(await list.getByRole('link').allTextContents()).toEqual([t('السعر: عدد الخانات العشرية المسموحة: 2', 'Price: Decimals allowed: 2')]);
    await field(page, 'السعر', 'Price').fill('10.5');
    await list.waitFor({ state: 'detached' });
    await save(page).click();
    await page.getByText(t('حُفظ المنتج', 'The product is saved')).first().waitFor();
    await page.close();
  });

  test('a text that is too long says so at once', async ({ expect }) => {
    const page = await open();
    await field(page, 'الاسم', 'Name').fill('x'.repeat(43));
    expect(await page.locator('.lz-field-error').textContent()).toContain('3');
    await page.close();
  });

  test('an own control keeps the name, and what it gives is a value like any other', async ({ expect }) => {
    const page = await open('replaced');
    await page.getByRole('radio', { name: t('كبير', 'Large') }).check({ force: true });
    expect(await page.getByRole('radio', { name: t('كبير', 'Large') }).isChecked()).toBe(true);
    expect(await page.locator('.lz-field').last().locator('label').first().textContent()).toBe(t('المقاس', 'Size'));
    await page.close();
  });

  test('who may only read sees words and numbers as people write them, and can change nothing', async ({ expect }) => {
    const page = await open('read-only');
    expect(await field(page, 'المخزن', 'Warehouse').inputValue()).toBe(t('الرياض', 'Riyadh'));
    expect(await field(page, 'السعر', 'Price').inputValue()).toBe('1,350.00');
    expect(await field(page, 'يُباع منذ', 'Sold since').inputValue()).toContain('2026');
    expect(await page.locator('input:not([readonly], [disabled]), textarea:not([readonly]), select').count()).toBe(0);
    await page.close();
  });

  test('a page that is older than the server draws nothing wrong', async ({ expect }) => {
    const page = await open('too-new');
    await page.getByText(t('هذه الصفحة أقدم من الخادم', 'This page is older than the server')).waitFor();
    expect(await page.locator('input').count()).toBe(0);
    await page.close();
  });

  test('on a phone nothing stands outside the page', async ({ expect }) => {
    const page = await open('', 320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.close();
  });

  test('a new record takes what is set once, waits with what is set later, and each field has its language and form', async ({ expect }) => {
    const page = await open('new');
    const form = await page.locator('[data-stage] input').evaluateAll(all => (all as HTMLInputElement[]).map(one => [one.type, one.readOnly, one.lang, one.dir]));
    expect(form).toEqual([['text', false, '', 'auto'], ['email', false, '', 'ltr'], ['text', false, 'en', 'ltr'], ['text', true, '', expect.any(String)], ['text', false, '', 'auto']]);
    const widths = await page.locator('.lz-field').evaluateAll(all => all.map(one => Math.round(one.getBoundingClientRect().width)));
    expect(widths[4]).toBeGreaterThan(widths[0]! * 1.8);
    await page.close();
  });
});
