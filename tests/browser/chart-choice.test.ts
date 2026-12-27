import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-30: values that people choose in a chart. */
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
  const open = async (scene = '', hasTouch = false) => {
    const context = await browser.newContext({ viewport: { width: 900, height: 900 }, reducedMotion: 'reduce', hasTouch });
    const page = await context.newPage();
    await page.goto(`${server.url}/${lang}/stage/ChartChoice.html#language=${lang}${scene && `&scene=${scene}`}`);
    await page.locator('.lz-chart-choice').first().waitFor();
    return page;
  };
  const chosen = (page: Page, at = 0) => page.locator('.lz-chart-choice').nth(at).locator('.lz-chart-choice-list li').allTextContents();
  const rooms = (page: Page) => page.locator('.lz-chart-plot').locator('.lz-chart-room, .lz-chart-chosen > rect');
  const total = (page: Page) => page.locator('p > strong').last().textContent();
  const names = [t('سبتمبر', 'September'), t('أكتوبر', 'October'), t('نوفمبر', 'November'), t('ديسمبر', 'December')];

  test('a press chooses, a second value is added, and a press again lets go', async ({ expect: within }) => {
    const page = await open();
    within(await total(page)).toBe('557');
    await rooms(page).nth(3).click();
    await within.poll(() => chosen(page)).toEqual([names[3]]);
    within(await total(page)).toBe('142');
    await rooms(page).nth(0).click();
    await within.poll(() => chosen(page)).toEqual([names[3], names[0]]);
    within(await page.locator('.lz-chart-chosen').count()).toBe(2);
    within(await page.locator('.lz-chart-veil').count()).toBe(2);
    /* A press that ends over another value chooses none. */
    await rooms(page).nth(1).hover();
    await page.mouse.down();
    await rooms(page).nth(2).hover();
    await page.mouse.up();
    within(await chosen(page)).toEqual([names[3], names[0]]);
    await rooms(page).nth(3).click();
    await within.poll(() => chosen(page)).toEqual([names[0]]);
    await page.context().close();
  });

  test('a tap chooses, on columns and on a row of the donut', async ({ expect: within }) => {
    const page = await open('', true);
    await rooms(page).nth(2).tap();
    await within.poll(() => chosen(page)).toEqual([names[2]]);
    await page.locator('.lz-parts > li').nth(1).locator('.lz-num').first().tap();
    await within.poll(() => chosen(page, 1)).toEqual([t('مُرسل', 'Sent')]);
    within(await total(page)).toBe('20');
    await page.context().close();
  });

  test('the keyboard reads, chooses, and says what is chosen', async ({ expect: within }) => {
    const page = await open();
    const slider = page.getByRole('slider');
    await slider.focus();
    await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight');
    await page.keyboard.press('Enter');
    await within.poll(() => chosen(page)).toEqual([names[1]]);
    within(await slider.getAttribute('aria-valuetext')).toContain(`${names[1]}${t('، مختار', ', chosen')}:`);
    const pick = page.getByRole('button', { name: t('جديد', 'New'), exact: true });
    await pick.focus();
    await page.keyboard.press('Space');
    await within.poll(() => pick.getAttribute('aria-pressed')).toBe('true');
    within(await total(page)).toBe('6');
    await page.context().close();
  });

  test('a value that is let go below the chart gives the focus to the next one, and the last one to the chart', async ({ expect: within }) => {
    const page = await open('chosen');
    const list = page.locator('.lz-chart-choice-list li button');
    await list.first().focus();
    await page.keyboard.press('Enter');
    await within.poll(() => list.count()).toBe(1);
    within(await list.first().evaluate(one => one === document.activeElement)).toBe(true);
    await page.keyboard.press('Enter');
    await within.poll(() => list.count()).toBe(0);
    within(await page.getByRole('slider').evaluate(one => one === document.activeElement)).toBe(true);
    within(await page.locator('.lz-chart-choice-list').textContent()).toBe(t('اضغط قيمة في الرسم لاختيارها', 'Press a value in the chart to choose it'));
    await page.context().close();
  });

  test('one press clears all, and nothing below the chart moves', async ({ expect: within }) => {
    const page = await open('chosen');
    const height = () => page.locator('.lz-chart-choice').evaluate(one => one.getBoundingClientRect().height);
    const before = await height();
    await page.getByRole('button', { name: t('ألغ الكل', 'Clear all') }).click();
    await within.poll(() => chosen(page)).toEqual([]);
    within(await height()).toBe(before);
    within(await page.locator('.lz-chart-chosen, .lz-chart-veil').count()).toBe(0);
    await page.context().close();
  });

  test('a chosen value stays while the chart does not have it', async ({ expect: within }) => {
    const page = await open('line');
    within((await chosen(page)).length).toBe(2);
    within(await page.locator('.lz-chart-chosen').count()).toBe(1);
    await rooms(page).first().click();
    await within.poll(async () => (await chosen(page)).length).toBe(3);
    await page.context().close();
  });

  test('two charts in one choice show the same, and a single choice moves', async ({ expect: within }) => {
    const page = await open('parts');
    within(await page.locator('.lz-chart-pick[aria-pressed=true]').count()).toBe(2);
    /* The middle of a bent part can lie outside of it, so the press goes to a point that belongs to it. */
    const point = await page.locator('.lz-ring svg > path').nth(1).evaluate(part => {
      const box = part.getBoundingClientRect();
      for (let x = box.left + 2; x < box.right; x += 4) for (let y = box.top + 2; y < box.bottom; y += 4) if (document.elementFromPoint(x, y) === part) return { x: x + 2, y: y + 2 };
      throw new Error('No point of this part can be pressed');
    });
    await page.mouse.click(point.x, point.y);
    await within.poll(() => chosen(page)).toEqual([t('تحويل', 'Bank transfer')]);
    within(await page.locator('.lz-chart-pick[aria-pressed=true]').allTextContents()).toEqual([t('تحويل', 'Bank transfer'), t('تحويل', 'Bank transfer')]);
    await page.context().close();
  });
});
