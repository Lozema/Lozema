import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { bridgeFolders } from '../lib/framework.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { LANGUAGES, scenes } from '../visual/scenes.mjs';

/* The adapter of the framework's forms and editors (IM-05.3), on the real ones. axe reads the same pages in pages.test.ts. */
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
  server = await serve(ROOT, await bridgeFolders(ROOT));
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

async function open(name: string, lang: 'ar' | 'en'): Promise<Page> {
  const url = `/form-${name}-${lang}`;
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="haly">${scenes(ROOT).find(s => s.name === name)!.html(lang)}</html>`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(server.url + url);
  await page.waitForSelector('html[data-ready]');
  return page;
}
const value = (page: Page, field: string) => page.evaluate(name => (window as unknown as { productForm: { value: Record<string, unknown> } }).productForm.value[name], field);

for (const { lang } of LANGUAGES) {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);

  test.concurrent(`names, hints, errors and required fields reach a screen reader, ${lang}`, async () => {
    const page = await open('bridge-form', lang);
    const field = (ar: string, en: string) => page.getByRole('textbox', { name: t(ar, en), exact: true });
    const describedBy = (node: Element) => (node.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent).join('|');
    const wrong = t('اكتب قيمة في هذا الحقل', 'Fill in this field');

    const name = field('اسم المنتج', 'Product name');
    expect(await name.evaluate(describedBy)).toBe(wrong);
    expect(await name.getAttribute('aria-required')).toBe('true');
    expect(await name.getAttribute('aria-invalid')).toBe('true');
    expect(await page.getByText(wrong).first().isVisible()).toBe(true);
    expect(await field('الرمز', 'Code').evaluate(describedBy)).toBe(t('يظهر في الفاتورة ولا يتكرر', 'Shown on the invoice, never used twice'));
    expect(await field('الرمز', 'Code').getAttribute('aria-required')).toBeNull();
    /* the control in front of a list knows its field, that it must be filled, and the error */
    const status = page.locator('.field.Status .select2-focusser');
    expect(await status.evaluate(node => node.getAttribute('aria-labelledby')!.split(' ').map(id => document.getElementById(id)!).map(e => e.getAttribute('aria-label') ?? e.lastChild?.textContent ?? '').filter(Boolean).join(' '))).toBe(t('الحالة مطلوب', 'Status required'));
    expect(await status.evaluate(describedBy)).toBe(wrong);

    await name.fill('x');
    await name.press('Tab');
    expect(await name.getAttribute('aria-invalid')).toBeNull();
    expect(await page.locator('.field.Name .vx').isVisible()).toBe(false);
    await page.close();
  });

  test.concurrent(`a condition shows a field, a section closes with the keyboard, ${lang}`, async () => {
    const page = await open('bridge-form', lang);
    const lowest = page.getByRole('textbox', { name: t('أقل كمية', 'Lowest quantity'), exact: true });
    expect(await lowest.isVisible()).toBe(false);
    await page.getByRole('checkbox', { name: t('تنبيه عند النقص', 'Warn when low') }).check();
    expect(await lowest.isVisible()).toBe(true);
    const section = page.getByRole('button', { name: t('المخزون', 'Stock'), exact: true });
    expect(await section.getAttribute('aria-expanded')).toBe('true');
    await section.press('Enter');
    expect(await section.getAttribute('aria-expanded')).toBe('false');
    expect(await lowest.isVisible()).toBe(false);
    await page.close();
  });

  test.concurrent(`the tabs follow the arrow keys in the direction of reading, ${lang}`, async () => {
    const page = await open('bridge-form', lang);
    const tab = (ar: string, en: string) => page.getByRole('tab', { name: t(ar, en), exact: true });
    const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    await tab('عام', 'General').focus();
    for (const [key, ar, en] of [[forward, 'الشحن', 'Shipping'], [forward, 'عام', 'General'], ['End', 'الشحن', 'Shipping'], ['Home', 'عام', 'General']] as const) {
      await page.keyboard.press(key);
      await tab(ar, en).and(page.locator('[aria-selected="true"]')).waitFor();
      expect(await tab(ar, en).evaluate(e => e === document.activeElement)).toBe(true);
      expect(await page.locator('[role=tab][tabindex="0"]').count()).toBe(1);
    }
    await page.close();
  });
}

test.concurrent('numbers are typed and pasted in Arabic digits, within the limits of the field', async () => {
  const page = await open('bridge-form', 'ar');
  const price = page.locator('[id="Product_Price"]');
  const key = async (keys: string) => {
    /* the key as an Arabic keyboard sends it */
    for (const letter of keys) await price.dispatchEvent('keypress', { key: letter, charCode: letter.charCodeAt(0), keyCode: letter.charCodeAt(0), bubbles: true, cancelable: true });
  };
  await price.focus();
  await key('١٢٥٠٫٧٥٩');
  await price.blur();
  expect(await price.inputValue()).toBe('1,250.75');
  expect(await value(page, 'Price')).toBe(1250.75);

  await price.fill('');
  await key('٩٩٩٩٩٩٩');
  await price.blur();
  expect(await value(page, 'Price')).toBe(999999);

  await price.fill('');
  await price.focus();
  await page.evaluate(() => document.execCommand('insertText', false, '٣٬٤٥٠٫٥'));
  await price.blur();
  expect(await value(page, 'Price')).toBe(3450.5);

  const quantity = page.locator('[id="Product_Quantity"]');
  await quantity.fill('١٢');
  await quantity.blur();
  expect(await value(page, 'Quantity')).toBe(12);
  expect([await price.getAttribute('inputmode'), await quantity.getAttribute('inputmode')]).toEqual(['decimal', 'numeric']);
  await page.close();
});

for (const { lang } of LANGUAGES)
  test.concurrent(`the small buttons of the editors have names and work with the keyboard, ${lang}`, async () => {
    const page = await open('bridge-fields', lang);
    const name = (ar: string, en: string) => page.getByRole('button', { name: lang === 'ar' ? ar : en, exact: true });
    expect(await name('فتح التقويم: تاريخ الطلب', 'Open the calendar: Order date').count()).toBe(1);
    expect(await name('إزالة مشحون', 'Remove Shipped').count()).toBe(1);
    const delivery = page.getByRole('textbox', { name: lang === 'ar' ? 'موعد التسليم' : 'Delivery time', exact: true });
    const before = await delivery.inputValue();
    await name('التاريخ والوقت الآن: موعد التسليم', 'Set to now: Delivery time').press('Enter');
    expect(await delivery.inputValue()).not.toBe(before);
    await page.close();
  });

test.concurrent('a form that comes later is repaired too, and a disabled button of a toolbar says so', async () => {
  const page = await open('bridge-grid', 'en');
  expect(await page.locator('.tool-button.disabled').first().getAttribute('aria-disabled')).toBe('true');
  await page.evaluate(() => {
    const { Serenity: S } = window as unknown as Record<string, any>;
    const element = document.body.appendChild(document.createElement('div'));
    const later: unknown = new S.PropertyGrid({ element, idPrefix: 'Later_', items: [{ name: 'Day', title: 'Day', editorType: S.DateEditor, required: true }] });
    Object.assign(window, { later });
  });
  expect(await page.getByRole('button', { name: 'Open the calendar: Day' }).count()).toBe(1);
  expect(await page.locator('[id="Later_Day"]').getAttribute('aria-required')).toBe('true');
  await page.close();
});
