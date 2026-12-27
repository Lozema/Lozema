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

/* CX-41: who works on what, how much, and who has too much. */
describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const open = async (scene = '', width = 1100) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/ResourceLoad.html#language=${lang}${scene && `&scene=${encodeURIComponent(scene)}`}`);
    await page.locator('.lz-load-box tbody').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    return page;
  };
  const person = (page: Page, name: string) => page.locator('.lz-load-box tbody tr', { has: page.locator('th', { hasText: name }) }).first();
  const cell = (page: Page, name: string, day: string) => page.locator('.lz-load-box').evaluate((box, [who, when]) => {
    const at = [...box.querySelectorAll('thead tr:last-child > th')].findIndex(one => one.querySelector('.lz-sr')?.textContent?.includes(when!));
    return [...box.querySelectorAll('tbody > tr')].find(row => row.querySelector('th')!.textContent!.includes(who!))!.children[at]!.textContent!.replaceAll('\u200e', '').trim();
  }, [name, day] as const);
  const [sara, omar, huda] = [t('سارة', 'Sara'), t('عمر', 'Omar'), t('هدى', 'Huda')];
  const dec = (day: number) => t(`${day} ديسمبر`, `${day} December`);

  test('too much work is said in words, and days off count as no time', async ({ expect }) => {
    const page = await open();
    /* The count and the shelves fall together on the 23rd and the 24th. */
    expect(await person(page, sara).locator('.lz-load-much').innerText()).toContain(t('عمل فوق الوقت المتاح: يومان، بدءًا من 23/12/2026', 'More work than time: 2 days, first on 23/12/2026'));
    expect(await cell(page, sara, dec(23))).toBe(t('125% فوق المتاح', '125% More than the time'));
    expect(await cell(page, sara, dec(22))).toBe('75%');
    expect(await cell(page, sara, dec(25))).toBe(t('بلا عمل', 'Off'));
    expect(await cell(page, sara, dec(30))).toBe(t('متاح', 'Free'));
    /* Four hours are a whole day for Omar. */
    expect(await cell(page, omar, dec(23))).toBe('100%');
    expect(await person(page, omar).locator('.lz-load-much').count()).toBe(0);
    expect(await cell(page, huda, dec(28))).toBe(t('بلا عمل', 'Off'));
    expect(await person(page, huda).innerText()).toContain(t('لا أيام عمل في مدة: طباعة الملصقات', 'No working day in the time of: Print the labels'));
    await page.close();
  });

  test('a day stands below the same day of the Gantt chart, and both scroll together', async ({ expect }) => {
    const page = await open('', 800);
    const places = () => page.evaluate(() => {
      const start = (one: Element) => (document.dir === 'rtl' || document.documentElement.dir === 'rtl' ? one.getBoundingClientRect().right : one.getBoundingClientRect().left);
      return [[...document.querySelectorAll('.lz-gantt-time > div:last-child > span')].map(start), [...document.querySelectorAll('.lz-load-box thead tr:last-child > th:not(:first-child)')].map(start)];
    });
    const compare = async () => {
      const [above, below] = await places();
      expect(below!.length).toBe(above!.length);
      expect(Math.max(...above!.map((at, index) => Math.abs(at - below![index]!)))).toBeLessThan(1);
      return above![0]!;
    };
    const first = await compare();
    const [gantt, load] = [page.locator('.lz-gantt-box'), page.locator('.lz-load-box')];
    const far = lang === 'ar' ? -150 : 150;
    await gantt.evaluate((box, by) => { box.scrollLeft = by; }, far);
    await expect.poll(() => load.evaluate(box => box.scrollLeft)).toBe(far);
    expect(Math.abs(await compare() - first)).toBeGreaterThan(140);
    /* And with the keys, from below. */
    await load.focus();
    await page.keyboard.press(lang === 'ar' ? 'ArrowRight' : 'ArrowLeft');
    await expect.poll(() => gantt.evaluate(box => Math.abs(box.scrollLeft))).toBeLessThan(150);
    await expect.poll(async () => Math.abs(await gantt.evaluate(box => box.scrollLeft) - await load.evaluate(box => box.scrollLeft))).toBeLessThan(1);
    await page.close();
  });

  test('the load follows a task that is moved, and the tasks of a person open with the keyboard', async ({ expect }) => {
    const page = await open();
    const button = person(page, sara).getByRole('button', { name: t('إظهار مهام: سارة', 'Show the tasks of: Sara') });
    await button.press('Enter');
    const parts = page.locator('.lz-load-task');
    expect((await parts.locator('th').allInnerTexts()).map(text => text.replaceAll(/\n+/g, '\n'))).toEqual([
      t('جرد المخزن\n20/12/2026 – 24/12/2026 · العمل: 30 ساعة', 'Count the stock\n20/12/2026 – 24/12/2026 · Work: 30 hours'),
      t('نقل الرفوف\n23/12/2026 – 29/12/2026 · العمل: 20 ساعة', 'Move the shelves\n23/12/2026 – 29/12/2026 · Work: 20 hours'),
    ]);
    /* Four days later the shelves wait for the end of the count. */
    const row = page.locator('.lz-gantt tbody tr', { hasText: t('نقل الرفوف', 'Move the shelves') });
    await row.focus();
    for (let day = 0; day < 4; day++) await page.keyboard.press(`Alt+${lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'}`);
    await expect.poll(() => person(page, sara).locator('.lz-load-much').count()).toBe(0);
    expect(await cell(page, sara, dec(24))).toBe('75%');
    await person(page, sara).getByRole('button').press('Enter');
    expect(await parts.count()).toBe(0);
    await page.close();
  });

  test('a week with one day too full is marked, though the week is not', async ({ expect }) => {
    const page = await open('scale=weeks');
    const over = page.locator('.lz-load-over');
    expect(await over.count()).toBe(1);
    expect((await over.innerText()).replaceAll('\u200e', '')).toContain('83%');
    expect(await over.locator('.lz-sr').textContent()).toContain(t('فوق المتاح: يوم', 'More than the time: 1 day'));
    expect(await over.locator('.lz-icon').count()).toBe(1);
    await page.close();
  });

  test('in a narrow place the words stay without the days', async ({ expect }) => {
    const page = await open('', 360);
    expect(await page.locator('.lz-load-box td:visible, .lz-load-box thead th:visible').count()).toBe(1);
    expect(await person(page, sara).innerText()).toContain('23/12/2026');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.close();
  });
});
