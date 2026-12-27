import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-31: filters of a list as small charts. */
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
  const open = async (scene = '', width = 1200) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/VisualFilterBar.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('.lz-visual-filters').waitFor();
    return page;
  };
  const chart = (page: Page, name: string) => page.getByRole('group', { name, exact: true });
  const numbers = (page: Page, name: string) => chart(page, name).locator('.lz-bars-line .lz-num').allTextContents();
  const tags = (page: Page) => page.locator('.lz-tag-list li bdi').allTextContents();
  const city = t('المدينة', 'City');
  const status = t('الحالة', 'Status');

  test('a choice in one chart narrows the others, and never itself', async ({ expect: within }) => {
    const page = await open();
    await chart(page, city).getByRole('button', { name: t('جدة', 'Jeddah') }).waitFor();
    within(await numbers(page, city)).toEqual(['104', '59', '34']);
    await chart(page, status).getByRole('button', { name: t('جديد', 'New') }).click();
    await within.poll(() => numbers(page, city)).toEqual(['9', '14', '0']);
    within(await chart(page, status).locator('.lz-parts .lz-num').first().textContent()).toBe('113');
    within(await page.locator('.lz-filter-tools .lz-badge').textContent()).toContain('23');
    await page.close();
  });

  test('beside a small ring no name runs into its number', async ({ expect: within }) => {
    const page = await open('', 820);
    await chart(page, status).locator('.lz-parts > li').first().waitFor();
    const overlaps = () => chart(page, status).locator('.lz-parts > li').evaluateAll(lines => lines.filter(line => {
      const range = document.createRange();
      range.selectNodeContents(line.querySelector('bdi')!);
      const [name, number] = [range.getBoundingClientRect(), line.querySelector('.lz-num')!.getBoundingClientRect()];
      return name.left < number.right && number.left < name.right;
    }).map(line => line.textContent));
    within(await overlaps()).toEqual([]);
    /* Also with a name that has no place to break. */
    await chart(page, status).locator('.lz-parts bdi').first().evaluate(name => { name.textContent = 'Administrationsgebuehren'; });
    within(await overlaps()).toEqual([]);
    await page.close();
  });

  test('switching to fields and back keeps every filter', async ({ expect: within }) => {
    const page = await open('chosen');
    await chart(page, city).getByRole('button', { name: t('جدة', 'Jeddah'), pressed: true }).waitFor();
    const before = await page.locator('.lz-tag-list li').allTextContents();
    within(before.length).toBe(2);
    await page.getByRole('radio', { name: t('حقول', 'Fields') }).check({ force: true });
    await page.locator('.lz-filter-button').first().waitFor();
    within(await page.locator('.lz-filter-chart').count()).toBe(0);
    within(await page.locator('.lz-tag-list li').allTextContents()).toEqual(before);
    await page.getByRole('radio', { name: t('رسوم', 'Charts') }).check({ force: true });
    await chart(page, city).getByRole('button', { name: t('جدة', 'Jeddah'), pressed: true }).waitFor();
    within(await page.locator('.lz-filter-chart > [aria-busy]').count()).toBe(0);
    within(await page.locator('.lz-chart-choice .lz-chart-chosen').count()).toBe(1);
    await page.close();
  });

  test('one change asks once for each other chart, and switching there and back asks nothing', async ({ expect: within }) => {
    const page = await open('chosen');
    const asked = () => page.evaluate(() => ['City', 'Day'].map(name => performance.getEntriesByName(`asked ${name}`).length));
    await chart(page, city).getByRole('button', { name: t('الرياض', 'Riyadh') }).waitFor();
    await within.poll(asked).toEqual([1, 1]);
    await chart(page, city).getByRole('button', { name: t('الرياض', 'Riyadh') }).click();
    await within.poll(asked).toEqual([1, 2]);
    await page.getByRole('radio', { name: t('حقول', 'Fields') }).check({ force: true });
    await page.getByRole('radio', { name: t('رسوم', 'Charts') }).check({ force: true });
    await chart(page, city).getByRole('button', { name: t('الرياض', 'Riyadh'), pressed: true }).waitFor();
    within(await asked()).toEqual([1, 2]);
    await page.close();
  });

  test('a tag below the bar lets go of the value in the chart', async ({ expect: within }) => {
    const page = await open('chosen');
    await chart(page, city).getByRole('button', { name: t('جدة', 'Jeddah'), pressed: true }).waitFor();
    await page.locator('.lz-tag-list li').first().getByRole('button').click();
    await within.poll(() => chart(page, city).locator('[aria-pressed=true]').count()).toBe(0);
    within((await tags(page)).length).toBeLessThanOrEqual(1);
    await page.close();
  });

  test('on a phone the fields show, and no chart is loaded', async ({ expect: within }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    const loaded: string[] = [];
    page.on('request', request => loaded.push(request.url()));
    await page.goto(`${server.url}/${lang}/stage/VisualFilterBar.html#language=${lang}&scene=chosen`);
    await page.locator('.lz-visual-filters').waitFor();
    within(await page.locator('.lz-filter-chart, .lz-seg').count()).toBe(0);
    within(await page.locator('.lz-tag-list li').count()).toBe(2);
    await page.locator('.lz-filters button').first().click();
    await page.getByRole('dialog').locator('.lz-filter-button').first().waitFor();
    await page.close();
  });

  test('numbers that do not come can be asked for again, and the filter still works as a field', async ({ expect: within }) => {
    const page = await open('failed');
    const again = page.getByRole('button', { name: t('حاول مرة أخرى', 'Try again') });
    await again.first().waitFor();
    within(await again.count()).toBe(2);
    await again.first().click();
    await within.poll(() => again.count()).toBe(2);
    within(await page.locator('.lz-filter-chart').first().evaluate(one => one === document.activeElement)).toBe(true);
    await page.getByRole('radio', { name: t('حقول', 'Fields') }).check({ force: true });
    await page.locator('.lz-filter-button').first().waitFor();
    await page.close();
  });
});
