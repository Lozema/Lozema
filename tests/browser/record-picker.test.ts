import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* Choosing records from a long list on the server (IM-04.1): LZ-SEL-10. */
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
  server = await serve(ROOT);
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

const words = {
  ar: { title: 'اختيار أشخاص للدور', one: 'اختيار المسؤول', find: 'خالد', findOther: 'huda', names: ['سارة الأحمد', 'منى الحربي', 'سارة الشامي'], blocked: 'خالد العلي, في هذا الدور من قبل', all: 'اختيار كل ما في الصفحة', choose: 'اختيار', after: 'الصفحة التالية', before: 'الصفحة السابقة', chosen: 'المختار', place: '1 إلى 10 من 35', last: '31 إلى 35 من 35', count: 'عدد المختار: 2', remove: 'إزالة سارة الأحمد', nothing: 'لا توجد نتائج', failed: 'تعذّر تحميل القائمة', again: 'إعادة المحاولة', needOne: 'اختر سجلًا أولًا.' },
  en: { title: 'Choose people for the role', one: 'Choose the owner', find: 'Khaled', findOther: 'huda', names: ['Sara Alahmad', 'Mona Alharbi', 'Sara Alshami'], blocked: 'Khaled Alali, Already in this role', all: 'Choose all on this page', choose: 'Choose', after: 'Next page', before: 'Previous page', chosen: 'Chosen', place: '1 to 10 of 35', last: '31 to 35 of 35', count: 'Chosen: 2', remove: 'Remove Sara Alahmad', nothing: 'No results', failed: 'The list could not be loaded', again: 'Try again', needOne: 'Choose a record first.' },
} as const;

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];
  const open = async (name = 'record-picker', title: string = w.title, width = 1200) => {
    const page = await openExample(browser, server, name, lang, { viewport: { width, height: 900 } });
    await page.getByRole('button', { name: title }).click();
    await page.getByRole('row').nth(1).waitFor();
    return page;
  };
  const box = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true });
  const tags = (page: Page) => page.getByRole('list', { name: w.chosen }).locator('.lz-tag bdi').allTextContents();
  const find = async (page: Page, text: string, rows: number) => {
    await page.getByRole('searchbox').fill(text);
    await page.waitForFunction(count => document.querySelectorAll('.lz-picker-rows tbody tr').length === count, rows);
  };
  const place = (page: Page, text: string) => page.waitForFunction(wanted => document.querySelector('.lz-picker-pages output')?.textContent.replace(/\u200E/g, '') === wanted, text);

  test('what is chosen survives another search and another page, and can be taken back', async () => {
    const page = await open();
    await place(page, w.place);
    await box(page, w.names[0]).check();
    await find(page, w.findOther, 5);
    await page.getByRole('row').nth(1).getByRole('cell').nth(1).click();
    expect(await tags(page)).toHaveLength(2);
    await page.locator('output.lz-sr').getByText(w.count).waitFor({ state: 'attached' });
    await find(page, '', 10);
    for (let turn = 0; turn < 3; turn++) await page.getByRole('button', { name: w.after }).click();
    await place(page, w.last);
    expect(await page.getByRole('button', { name: w.after }).getAttribute('aria-disabled')).toBe('true');
    expect(await tags(page)).toHaveLength(2);
    await page.getByRole('button', { name: w.remove }).click();
    await page.getByRole('row').nth(1).getByRole('checkbox').check();
    await page.locator('.lz-dialog-foot').getByRole('button').first().click();
    expect(await page.locator('[data-chosen]').getAttribute('data-chosen')).toBe('7 31');
    expect(await page.getByRole('dialog').count()).toBe(0);
    await page.close();
  });

  test('a record that cannot be chosen says why, also when the whole page is chosen', async () => {
    const page = await open();
    expect(await box(page, w.blocked).isDisabled()).toBe(true);
    await box(page, w.all).check();
    expect(await tags(page)).toHaveLength(9);
    expect(await box(page, w.blocked).isChecked()).toBe(false);
    await box(page, w.all).uncheck();
    expect(await page.getByRole('list', { name: w.chosen }).count()).toBe(0);
    await page.locator('.lz-dialog-foot').getByRole('button').first().press('Enter');
    await page.locator('output.lz-sr').getByText(w.needOne).waitFor({ state: 'attached' });
    expect(await page.getByRole('dialog').count()).toBe(1);
    await page.close();
  });

  test('the Tab key enters the rows once, and arrow keys go from row to row', async () => {
    const page = await open();
    const here = () => page.evaluate(() => document.activeElement!.getAttribute('aria-label'));
    await box(page, w.all).focus();
    await page.keyboard.press('Tab');
    expect(await here()).toBe(w.names[0]);
    /* The one that cannot be chosen is passed. */
    await page.keyboard.press('ArrowDown');
    expect(await here()).not.toContain(w.blocked);
    await page.keyboard.press('Space');
    expect(await tags(page)).toHaveLength(1);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    expect(await box(page, (await tags(page))[0]!).evaluate(element => element === document.activeElement)).toBe(true);
    await page.close();
  });

  test('Enter in the search searches, nothing found is said, and a failed list can be loaded again', async () => {
    const page = await open();
    const search = page.getByRole('searchbox');
    await search.fill('zzz');
    await search.press('Enter');
    await page.getByRole('heading', { name: w.nothing }).waitFor();
    expect(await page.getByRole('dialog').count()).toBe(1);
    await search.fill('offline');
    await page.getByText(w.failed).waitFor();
    await page.getByRole('button', { name: w.again }).click();
    await place(page, w.place);
    await page.close();
  });

  test('one record only, and nothing is wider than a small phone', async () => {
    const page = await open('record-picker-one', w.one, 320);
    const one = page.getByRole('radio');
    await one.first().check();
    await page.getByRole('radio', { disabled: false }).nth(1).check();
    expect(await page.locator('.lz-picker-rows :checked').count()).toBe(1);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth <= 320, document.querySelector('.lz-dialog-body')!.scrollWidth <= document.querySelector('.lz-dialog-body')!.clientWidth])).toEqual([true, true]);
    await page.locator('.lz-dialog-foot').getByRole('button').first().click();
    expect(await page.locator('[data-chosen]').getAttribute('data-chosen')).toBe('3');
    await page.close();
  });
});
