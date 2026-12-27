import fs from 'node:fs';
import { createRequire } from 'node:module';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
/* CX-24. Weeks, special days, Hijri months and the time with seconds, on the example page. */
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await launch();
  server = await serve(ROOT);
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

type Lang = 'ar' | 'en';
const [MARKS, WEEKS, HIJRI, PAIR] = [0, 1, 2, 3] as const;
const open = (lang: Lang) => openExample(browser, server, 'work-calendar', lang, { timezoneId: 'America/Los_Angeles' });
const calendar = (page: Page, at: number) => page.locator('.lz-cal-work').nth(at);
const days = (page: Page, at: number) => calendar(page, at).locator('td .lz-day');
const chosen = (page: Page, at: number) => calendar(page, at).locator('[aria-selected="true"] .lz-day > [aria-hidden]:nth-child(2)').allTextContents();
const heard = (page: Page) => page.evaluate(() => document.activeElement?.querySelector('.lz-sr')?.textContent);
const heads = (page: Page, at: number) => calendar(page, at).locator('.lz-cal-names > strong').allTextContents();
const words = {
  ar: { national: 'الأربعاء 16 ديسمبر 2026 اليوم الوطني', legend: ['إجازة رسمية', 'جرد'], week: 'الأحد 27 ديسمبر 2026 الأسبوع من 27 ديسمبر 2026 إلى 2 يناير 2027', rajab: 'رجب 1448 هـ', shaban: 'شعبان 1448 هـ', other: 'ديسمبر 2026 – يناير 2027', first: 'الجمعة 30 رجب 1448 هـ (8 يناير 2027)', hijri: 'الثلاثاء 13 رجب 1448 هـ (22 ديسمبر 2026)', two: ['ديسمبر 2026', 'يناير 2027'], next: ['يناير 2027', 'فبراير 2027'], friday: 'المخزن مغلق يوم الجمعة', open: 'فتح التقويم', start: 'بداية التشغيل', arrival: 'وقت الوصول', now: 'الآن', wrong: 'اكتب وقتًا مثل 10:30.' },
  en: { national: 'Wednesday 16 December 2026 National day', legend: ['Public holiday', 'Stock count'], week: 'Sunday 27 December 2026 Week from 27 December 2026 to 2 January 2027', rajab: 'Rajab 1448 AH', shaban: 'Shaʻban 1448 AH', other: 'December 2026 – January 2027', first: 'Friday 30 Rajab 1448 AH (8 January 2027)', hijri: 'Tuesday 13 Rajab 1448 AH (22 December 2026)', two: ['December 2026', 'January 2027'], next: ['January 2027', 'February 2027'], friday: 'The warehouse is closed on Fridays', open: 'Open the calendar', start: 'Start of the run', arrival: 'Time of arrival', now: 'Now', wrong: 'Enter a time such as 10:30.' },
} as const;

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];
  const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';

  test('a special day is read out with its meaning, and each kind has a shape in the legend', async ({ expect }) => {
    const page = await open(lang);
    const day = days(page, MARKS).filter({ hasText: w.national });
    expect([await day.locator('.lz-sr').textContent(), await day.locator('.lz-cal-mark').getAttribute('data-shape')]).toEqual([w.national, '0']);
    expect(await calendar(page, MARKS).locator('td .lz-cal-mark').count()).toBe(3);
    expect(await calendar(page, MARKS).locator('.lz-cal-legend > li').allTextContents()).toEqual(w.legend);
    expect(await calendar(page, MARKS).locator('.lz-cal-legend .lz-cal-mark').evaluateAll(all => all.map(one => (one as HTMLElement).dataset['shape']))).toEqual(['0', '1']);
    await page.close();
  });

  test('a press or Enter takes the whole week, across the end of a month too', async ({ expect }) => {
    const page = await open(lang);
    expect(await chosen(page, WEEKS)).toEqual(['20', '21', '22', '23', '24', '25', '26']);
    await days(page, WEEKS).filter({ hasText: /^.*2026.*15$/ }).first().click();
    expect(await chosen(page, WEEKS)).toEqual(['13', '14', '15', '16', '17', '18', '19']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Home');
    expect(await heard(page)).toBe(w.week);
    await page.keyboard.press('Enter');
    expect(await chosen(page, WEEKS)).toEqual(['27', '28', '29', '30', '31']);
    await page.close();
  });

  test('Hijri months: keys go by them, and the other calendar stands beside', async ({ expect }) => {
    const page = await open(lang);
    expect([await heads(page, HIJRI), await calendar(page, HIJRI).locator('.lz-cal-names > small').textContent(), await days(page, HIJRI).count(), await chosen(page, HIJRI)]).toEqual([[w.rajab], w.other, 30, ['13']]);
    await calendar(page, HIJRI).locator('.lz-day[tabindex="0"]').focus();
    expect(await heard(page)).toContain(w.hijri);
    for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowDown');
    for (let i = 0; i < 3; i++) await page.keyboard.press(forward);
    expect(await heard(page)).toBe(w.first);
    expect(await days(page, HIJRI).count()).toBe(30);
    await page.keyboard.press(forward);
    expect(await heads(page, HIJRI)).toEqual([w.shaban]);
    await page.keyboard.press('PageUp');
    expect([await heads(page, HIJRI), (await heard(page))?.includes('1448')]).toEqual([[w.rajab], true]);
    await page.close();
  });

  test('two months turn together, and a closed day says why and is not taken', async ({ expect }) => {
    const page = await open(lang);
    expect(await heads(page, PAIR)).toEqual(w.two);
    const friday = days(page, PAIR).filter({ hasText: w.friday }).nth(3);
    await friday.click({ force: true });
    expect([await friday.getAttribute('aria-disabled'), await calendar(page, PAIR).locator('.lz-small').last().textContent(), await chosen(page, PAIR)]).toEqual(['true', w.friday, ['22']]);
    await calendar(page, PAIR).locator('.lz-cal-head button').nth(1).click();
    expect(await heads(page, PAIR)).toEqual(w.next);
    await page.setViewportSize({ width: 375, height: 800 });
    const tops = await calendar(page, PAIR).locator('table').evaluateAll(all => all.map(one => one.getBoundingClientRect().top));
    expect(tops[1]! - tops[0]!).toBeGreaterThan(100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.close();
  });

  test('a date field opens the Hijri months and stores the Gregorian day', async ({ expect }) => {
    const page = await open(lang);
    await page.getByRole('button', { name: w.open }).click();
    const panel = page.getByRole('dialog');
    expect(await panel.locator('.lz-cal-names > strong').textContent()).toBe(w.rajab);
    await page.keyboard.press(forward);
    await page.keyboard.press('Enter');
    expect([await panel.count(), await page.getByRole('textbox').first().inputValue()]).toEqual([0, '23/12/2026']);
    await page.close();
  });

  test('a time with seconds: arrows change the part at the cursor, and the button puts in the present', async ({ expect }) => {
    const page = await open(lang);
    const input = page.getByRole('textbox', { name: w.start });
    const press = async (at: number, key: string) => {
      await input.evaluate((one: HTMLInputElement, where) => one.setSelectionRange(where, where), at);
      await page.keyboard.press(key);
      return input.inputValue();
    };
    await input.focus();
    expect([await press(8, 'ArrowUp'), await press(4, 'ArrowDown'), await press(0, 'ArrowUp')]).toEqual(['10:30:06', '10:29:06', '11:29:06']);
    await input.fill('٩:٠٥:٠٧');
    await input.blur();
    expect(await input.inputValue()).toBe('09:05:07');
    await page.getByRole('button', { name: w.now }).click();
    expect(await input.inputValue()).toMatch(/^\d\d:\d\d:\d\d$/);
    expect(await input.inputValue()).not.toBe('09:05:07');
    const arrival = page.getByRole('textbox', { name: w.arrival });
    await arrival.fill('25:99');
    await arrival.blur();
    await page.getByText(w.wrong).waitFor();
    expect([await arrival.inputValue(), await arrival.getAttribute('aria-invalid'), await page.getByText(w.wrong).count()]).toEqual(['25:99', 'true', 1]);
    await page.close();
  });

  test('no faults for people who hear the page', async ({ expect }) => {
    const page = await open(lang);
    await page.evaluate(axe);
    expect(await page.evaluate(async () => ((await (globalThis as unknown as { axe: { run: (part: object) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run({ include: [['.lz-cal-work'], ['.lz-clock']] })).violations.map(one => `${one.id}: ${one.nodes.map(node => node.html).join(' ')}`)))).toEqual([]);
    await page.close();
  });
});
