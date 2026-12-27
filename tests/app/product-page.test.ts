import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, LANGUAGES, open, sql } from './app.ts';
import { check } from './check.ts';

let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser?.close(); });

const WORDS = {
  ar: { history: 'السجلات', tabbed: 'تبويبات', classic: 'كلاسيكي', edit: 'تعديل', kind: 'النوع', period: 'الفترة: الكل', none: 'لا توجد نتائج', clear: 'مسح التصفية', more: 'عرض المزيد', failed: 'تعذّر تحميل السجل الزمني', again: 'إعادة المحاولة', favorite: 'مفضل' },
  en: { history: 'Entries', tabbed: 'Tabbed', classic: 'Classic', edit: 'Edit', kind: 'Kind', period: 'Period: All', none: 'No results', clear: 'Clear filters', more: 'Show more', failed: 'The timeline could not be loaded', again: 'Try again', favorite: 'Favorite' },
};

/* CX-27. The page of a record with the new parts: the history is searched on the server, and the star of the reader stands beside the name. */
test.each(LANGUAGES)('a product page shows its history with a search, and the star of the reader: %s', async lang => {
  const w = WORDS[lang];
  const page = await open(browser, `app-${lang}`, '/');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const category = sql<number>('SELECT min("CategoryId") FROM "Categories"');
  const { EntityId } = await call<{ EntityId: number }>(page, 'Sales/Product/Create', { Entity: { Code: `${lang === 'ar' ? 'HA' : 'HE'}-900200`, ArabicName: 'مصباح مكتب', EnglishName: 'Desk lamp', CategoryId: category, Price: 10 } });
  /* 24 changes and the first entry: more than one part of the history. */
  for (let price = 11; price < 35; price++) {
    const { Entity } = await call<{ Entity: { Version: number } }>(page, 'Sales/Product/Retrieve', { EntityId });
    await call(page, 'Sales/Product/Update', { EntityId, Entity: { Price: price, Version: Entity.Version } });
  }
  await page.goto(`/products/${EntityId}#history`);
  /* The layout belongs to the person, and another test may have chosen the other one. */
  await page.getByText(w.tabbed, { exact: true }).click();
  await page.getByRole('tab').last().click();
  const history = page.getByRole('region', { name: w.history });
  const entries = history.locator('[data-lz-entry]');
  await expect.poll(() => entries.count()).toBe(20);
  /* The entries take their real height as they come into view, which moves the button. Pressed once it stands still, as a person does. */
  const more = history.getByRole('button', { name: w.more });
  await more.evaluate(button => new Promise<void>(done => {
    button.scrollIntoView({ block: 'center' });
    let [last, still] = [NaN, 0];
    const look = () => {
      const { top } = button.getBoundingClientRect();
      still = top === last ? still + 1 : 0;
      last = top;
      if (still === 10) done();
      else requestAnimationFrame(look);
    };
    look();
  }));
  await more.click();
  await expect.poll(() => entries.count(), { timeout: 15_000 }).toBe(25);
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });

  /* A value that only one change has as the new one, and the next as the old one. */
  await history.getByRole('searchbox').fill('27');
  await expect.poll(() => entries.count()).toBe(2);
  await history.getByRole('searchbox').fill('no such value');
  await history.getByText(w.none).first().waitFor();
  await history.getByRole('button', { name: w.clear }).last().click();
  await expect.poll(() => entries.count()).toBe(20);

  /* The server did not answer: the page says so and asks again. */
  await page.route('**/Audit/AuditEntry/List', route => route.abort());
  await history.getByRole('searchbox').fill('12');
  await history.getByText(w.failed).waitFor();
  await page.unroute('**/Audit/AuditEntry/List');
  await history.getByRole('button', { name: w.again }).click();
  await expect.poll(() => entries.count()).toBe(2);

  /* The star is the one of the list, and what somebody typed stays when it is pressed. */
  await page.locator('[role=tab]').first().click();
  await page.locator('#product-Note').fill('note');
  const star = page.getByRole('button', { name: w.favorite, exact: true });
  await star.click();
  await expect.poll(() => star.getAttribute('aria-pressed')).toBe('true');
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "RecordMarks" WHERE "Subject" = 'product' AND "SubjectId" = ${EntityId}`)).toBe(1);
  expect(await page.locator('#product-Note').inputValue()).toBe('note');

  /* In the other layout the history is a section below the others. Its period closes when its button leaves the window, and the focus stays with the button. */
  await page.locator('#product-Note').fill('');
  await page.getByText(w.classic, { exact: true }).click();
  await expect.poll(() => entries.count()).toBe(20);
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  const period = history.getByRole('button', { name: w.period });
  await period.focus();
  await page.keyboard.press('Enter');
  await page.locator('[role=dialog]:popover-open').waitFor();
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('[role=dialog]:popover-open').waitFor({ state: 'detached' });
  expect(await period.evaluate(button => button === document.activeElement)).toBe(true);
  await page.getByText(w.tabbed, { exact: true }).click();
  await page.context().close();
});
