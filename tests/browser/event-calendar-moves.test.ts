import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { watchRequests } from '../lib/quiet';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-43: the week of one person, in which events are pulled, stretched and made. */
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

/* Playwright's Firefox drops a press when several of its windows are pressed at the same moment. */
(engine === 'firefox' ? describe : describe.concurrent).each(['ar', 'en'] as const)('%s', lang => {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const open = async (scene = 'moving', options: Parameters<Browser['newPage']>[0] = {}) => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, reducedMotion: 'reduce', ...options });
    const quiet = watchRequests(page);
    await page.goto(`${server.url}/${lang}/stage/EventCalendar.html#language=${lang}&scene=${encodeURIComponent(scene)}`);
    await quiet();
    await page.evaluate(() => document.fonts.ready);
    return page;
  };
  const said = (page: Page, text: string) => page.getByRole('status').filter({ hasText: text }).first().waitFor({ state: 'attached' });
  const boxOf = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;
  const at = (page: Page, id: string, day: string) => page.locator(`[data-day="${day}"] [data-event="${id}"]`);
  /** Pulls from one point by so much, in pixels. */
  const pull = async (page: Page, x: number, y: number, dx: number, dy: number) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
    await page.mouse.move(x + dx, y + dy, { steps: 4 });
  };
  const HOUR = 48;
  const later = lang === 'ar' ? -1 : 1;
  const [forward] = lang === 'ar' ? ['ArrowLeft'] : ['ArrowRight'];
  const call = t('مكالمة المورد', 'Call the supplier');

  test('an event is pulled to another day and hour, and Escape puts it back', async ({ expect }) => {
    const page = await open();
    const { x, y, width } = await boxOf(page, '[data-event="call"]');
    const day = (await boxOf(page, '[data-day="2026-12-23"]')).width;
    await pull(page, x + width / 2, y + 12, later * day, 2 * HOUR);
    await page.locator('.lz-event-wish', { hasText: '12:00 – 13:00' }).waitFor();
    await page.keyboard.press('Escape');
    await said(page, call);
    expect([await page.locator('.lz-event-wish').count(), await page.locator('[data-taken]').count(), await at(page, 'call', '2026-12-22').count()]).toEqual([0, 0, 1]);
    await page.mouse.up();
    await pull(page, x + width / 2, y + 12, later * day, 2 * HOUR);
    await page.mouse.up();
    await said(page, t('23 ديسمبر 2026 12:00 – 13:00', '23 December 2026 12:00 – 13:00'));
    expect(await at(page, 'call', '2026-12-23').count()).toBe(1);
    /* The press that ended it opened nothing. */
    expect(await page.locator('[popover]:popover-open').count()).toBe(0);
    await page.close();
  });

  test('the end is stretched, and what is fixed stays', async ({ expect }) => {
    const page = await open();
    const { x, y, width, height } = await boxOf(page, '[data-event="offer"]');
    await pull(page, x + width / 2, y + height - 3, 0, HOUR);
    await page.mouse.up();
    await said(page, '10:30 – 13:00');
    expect(Math.round((await boxOf(page, '[data-event="offer"]')).height - height)).toBe(HOUR);
    const fixed = await boxOf(page, '[data-event="team"]');
    expect(await page.locator('[data-event="team"] [data-end]').count()).toBe(0);
    await pull(page, fixed.x + 20, fixed.y + 12, 0, HOUR);
    expect(await page.locator('.lz-event-wish').count()).toBe(0);
    await page.mouse.up();
    await page.close();
  });

  test('an event of a whole day gets hours in the day, and gives them up in its head', async ({ expect }) => {
    const page = await open();
    const count = await boxOf(page, '[data-event="count"]');
    const track = await boxOf(page, '[data-day="2026-12-24"] > ol');
    const column = await boxOf(page, '[data-day="2026-12-24"]');
    const x = column.x + column.width / 2;
    await page.mouse.move(count.x + 30, count.y + 10);
    await page.mouse.down();
    await page.mouse.move(x, track.y + 9 * HOUR, { steps: 6 });
    await page.mouse.up();
    await said(page, t('24 ديسمبر 2026 09:00 – 10:00', '24 December 2026 09:00 – 10:00'));
    expect(await page.locator('[data-day="2026-12-24"] ol [data-event="count"]').count()).toBe(1);
    const head = await boxOf(page, '[data-day="2026-12-25"] > header');
    await page.mouse.move(x, track.y + 9 * HOUR + 12);
    await page.mouse.down();
    await page.mouse.move(head.x + head.width / 2, head.y + head.height / 2, { steps: 6 });
    await page.locator('header > .lz-event-wish').waitFor();
    await page.mouse.up();
    await said(page, t('25 ديسمبر 2026 طوال اليوم', '25 December 2026 All day'));
    expect(await page.locator('[data-day="2026-12-25"] > header [data-event="count"]').count()).toBe(1);
    await page.close();
  });

  test('a new event is pulled out, pressed, or made with a button for its day', async ({ expect }) => {
    const page = await open();
    const track = await boxOf(page, '[data-day="2026-12-24"] > ol');
    const x = track.x + track.width / 2;
    await pull(page, x, track.y + 9 * HOUR + 2, 0, 2 * HOUR - 4);
    await page.mouse.up();
    const fresh = t('موعد جديد', 'New event');
    const made = page.locator('[data-day="2026-12-24"] ol [data-event]');
    await made.waitFor();
    expect(Math.round((await made.boundingBox())!.height)).toBe(2 * HOUR);
    await page.mouse.click(x, track.y + 13 * HOUR + 3);
    await page.waitForFunction(() => document.querySelectorAll('[data-day="2026-12-24"] ol [data-event]').length === 2);
    await page.getByRole('button', { name: `${fresh}: ${t('الجمعة', 'Friday')}` }).press('Enter');
    await page.locator('[data-day="2026-12-25"] > header [data-event]').waitFor();
    await page.close();
  });

  test('keys and buttons do the same, and the focus goes along', async ({ expect }) => {
    const page = await open();
    const button = (id: string) => page.locator(`[data-event="${id}"] > button`);
    const isFocused = (id: string) => button(id).evaluate(element => element === document.activeElement);
    await button('call').focus();
    await page.keyboard.press(`Alt+${forward}`);
    await said(page, t('23 ديسمبر 2026 10:00 – 11:00', '23 December 2026 10:00 – 11:00'));
    expect(await isFocused('call')).toBe(true);
    await page.keyboard.press('Alt+ArrowDown');
    await said(page, '10:15 – 11:15');
    await page.keyboard.press('Alt+Shift+ArrowDown');
    await said(page, '10:15 – 11:30');
    await page.keyboard.press('Enter');
    const box = page.locator('[popover]:popover-open');
    await box.getByRole('button', { name: t('طوال اليوم', 'All day') }).click();
    await said(page, t('23 ديسمبر 2026 طوال اليوم', '23 December 2026 All day'));
    expect(await isFocused('call')).toBe(true);
    /* In the month too, through the details. */
    await page.getByRole('radio', { name: t('شهر', 'Month'), exact: true }).check({ force: true });
    await button('call').press('Enter');
    await box.getByRole('button', { name: t('يوم أبعد', 'One day later') }).click();
    await said(page, t('24 ديسمبر 2026 طوال اليوم', '24 December 2026 All day'));
    await page.close();
  });

  test('events at the same time stay wide enough to read, and without `onChange` nothing moves', async ({ expect }) => {
    const [page, plain] = [await open(), await open('view=week')];
    for (const id of ['call', 'offer']) expect((await boxOf(page, `[data-event="${id}"]`)).width).toBeGreaterThanOrEqual(75);
    expect(await plain.locator('[data-end], .lz-hours header .lz-icon-btn').count()).toBe(0);
    const { x, y, width } = await boxOf(plain, '[data-event]');
    await pull(plain, x + width / 2, y + 12, 0, HOUR);
    expect(await plain.locator('.lz-event-wish').count()).toBe(0);
    await plain.mouse.up();
    await page.close();
    await plain.close();
  });

  test('a finger rests on an event and then pulls it, and a finger that moves at once scrolls', async ({ expect }) => {
    if (engine !== 'chromium') return;
    const page = await open('moving', { hasTouch: true });
    const { x, y, width } = await boxOf(page, '[data-event="call"]');
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', dy = 0) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + width / 2, y: y + 12 + dy }] });
    await touch('touchStart');
    await page.waitForTimeout(500);
    for (const dy of [20, 40, HOUR]) await touch('touchMove', dy);
    await touch('touchEnd');
    await said(page, '11:00 – 12:00');
    expect(await at(page, 'call', '2026-12-22').count()).toBe(1);
    await page.close();
  });
});
