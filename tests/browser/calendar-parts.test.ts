import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

let server: Awaited<ReturnType<typeof serve>>;
let browser: Browser;
beforeAll(async () => {
  server = await serve(path.join(ROOT, 'docs/library/dist/site'));
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

/* CX-44 and CX-46: days in one row, and a month in a card. */
describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const open = async (name: string, scene = '', width = 900) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}${scene && `&scene=${encodeURIComponent(scene)}`}`);
    await page.locator('.lz-day').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    return page;
  };
  const day = (page: Page, number: number) => page.locator('.lz-day', { has: page.getByText(String(number), { exact: true }) });
  const chosen = (page: Page) => page.locator('[aria-selected=true] .lz-day > [aria-hidden]:not(.lz-cal-marks)').allInnerTexts();
  const focused = (page: Page) => page.evaluate(() => document.activeElement?.querySelector('[aria-hidden]')?.textContent);
  const [forth, back] = lang === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

  test('the arrow keys follow the direction of reading, and the row moves when the day leaves it', async ({ expect }) => {
    const page = await open('DateStrip', 'closed');
    await day(page, 23).focus();
    await page.keyboard.press(forth);
    expect(await focused(page)).toBe('24');
    await page.keyboard.press(back);
    await page.keyboard.press(back);
    expect(await focused(page)).toBe('22');
    await page.keyboard.press('End');
    const last = Number(await focused(page));
    await page.keyboard.press(forth);
    await expect.poll(() => focused(page)).toBe(String(last + 1));
    expect(await page.locator('.lz-day').count()).toBe(7);
    /* The day before stands where people begin to read. */
    const [a, b] = [await day(page, last).boundingBox(), await day(page, last + 1).boundingBox()];
    expect(lang === 'ar' ? a!.x > b!.x : a!.x < b!.x).toBe(true);
    await page.keyboard.press('PageDown');
    await expect.poll(() => page.locator('.lz-strip strong').innerText()).toContain(t('يناير', 'January'));
    await page.close();
  });

  test('marks and closed days say in words what they are, and a closed day is not chosen', async ({ expect }) => {
    const page = await open('DateStrip');
    expect(await day(page, 22).innerText()).toContain(t('زحام آخر الشهر', 'Rush at the end of the month'));
    expect(await day(page, 22).locator('.lz-cal-mark').count()).toBe(1);
    const friday = day(page, 25);
    expect(await friday.innerText()).toContain(t('لا تسليم يوم الجمعة', 'No deliveries on Fridays'));
    /* Playwright waits for `aria-disabled` to go away, a person does not. */
    await friday.click({ force: true });
    expect(await chosen(page)).toEqual(['22']);
    expect(await page.locator('.lz-strip > p').innerText()).toBe(t('لا تسليم يوم الجمعة', 'No deliveries on Fridays'));
    await day(page, 24).click();
    expect(await chosen(page)).toEqual(['24']);
    await page.close();
  });

  test('several days, and a period in either order', async ({ expect }) => {
    const several = await open('DateStrip', 'pick=days');
    await day(several, 23).click();
    await day(several, 24).click();
    expect(await chosen(several)).toEqual(['22', '23']);
    await several.close();
    const page = await open('DateStrip', 'pick=period');
    await day(page, 27).click();
    expect(await chosen(page)).toEqual(['27']);
    await day(page, 24).click();
    expect(await chosen(page)).toEqual(['24', '27']);
    expect(await page.locator('.lz-in-range').count()).toBe(4);
    expect(await page.locator('.lz-strip > p').innerText()).toContain('(4)');
    await page.close();
  });

  test('a narrow place shows fewer days, and nothing is cut off at 320 pixels', async ({ expect }) => {
    const page = await open('DateStrip', '', 320);
    const look = () => page.evaluate(() => {
      const box = document.querySelector('.lz-strip-row > div')!.getBoundingClientRect();
      const days = [...document.querySelectorAll('.lz-strip .lz-day')].map(one => one.getBoundingClientRect());
      return { days: days.length, inside: days.every(one => one.left >= box.left - 0.5 && one.right <= box.right + 0.5), wide: document.documentElement.scrollWidth > innerWidth };
    });
    const narrow = await look();
    expect(narrow).toMatchObject({ inside: true, wide: false });
    expect(narrow.days).toBeGreaterThanOrEqual(3);
    await page.setViewportSize({ width: 900, height: 900 });
    await expect.poll(async () => (await look()).days).toBeGreaterThan(narrow.days);
    expect((await look()).inside).toBe(true);
    /* The arrow beside the row goes on by as many days as there are. */
    const before = await day(page, 22).count();
    await page.getByRole('button', { name: t('أيام تالية', 'Later days') }).click();
    expect([before, await day(page, 22).count()]).toEqual([1, 0]);
    await page.close();
  });

  test('the card says how many events a day has and lists those of the chosen day', async ({ expect }) => {
    const page = await open('CalendarCard');
    const list = page.locator('.lz-cal-card > section:last-child');
    expect(await day(page, 22).innerText()).toContain(t('3 مواعيد', '3 events'));
    expect(await day(page, 23).innerText()).toContain(t('موعد واحد', '1 event'));
    expect(await day(page, 24).locator('.lz-cal-mark').count()).toBe(0);
    /* Whole days first, then by time. */
    expect(await list.locator('li bdi').allInnerTexts()).toEqual([t('جرد المخزن', 'Count the stock'), t('مكالمة المورد', 'Call the supplier'), t('اجتماع الفريق', 'Team meeting')]);
    expect(await list.locator('li').first().innerText()).toContain(t('طوال اليوم', 'All day'));
    await day(page, 24).click();
    expect(await list.innerText()).toBe(t('لا مواعيد في هذا اليوم', 'No events on this day'));
    /* Another month is asked for when it is shown. The list stays with the chosen day. */
    await page.getByRole('button', { name: t('الشهر التالي', 'Next month') }).click();
    await expect.poll(() => page.locator('.lz-cal-mark').count()).toBe(1);
    await day(page, 14).click();
    expect(await list.innerText()).toContain(t('تقديم الإقرار الضريبي', 'File the tax return'));
    await page.close();
  });

  test('the card fits a narrow place and a phone', async ({ expect }) => {
    const page = await open('CalendarCard', '', 320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const places = () => page.locator('.lz-cal-card > *').evaluateAll(all => all.map(one => Math.round(one.getBoundingClientRect().top)));
    let [month, list] = await places();
    expect(list).toBeGreaterThan(month!);
    await page.setViewportSize({ width: 900, height: 900 });
    [month, list] = await places();
    expect(list).toBe(month);
    await page.close();
  });
});
