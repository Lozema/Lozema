import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* IM-04.3, last part: records by their date. The page of the examples stands at 22 December 2026, 10:15 in Cairo. */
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

const words = {
  ar: { month: 'شهر', week: 'أسبوع', day: 'يوم', agenda: 'قائمة', today: 'اليوم', earlier: 'السابق', later: 'التالي', title: 'ديسمبر 2026', january: 'يناير 2027', order: 'تسليم الطلب 1042', drive: 'نقل إلى الإسكندرية', count: 'جرد المخزن', more: 'و2 أخرى', record: 'فتح السجل', none: 'لا توجد مواعيد', detail: 'مخزن القاهرة', four: '4 مواعيد', first: 'السبت', next: 'ArrowLeft', from: 'من 24 ديسمبر 2026', to: 'إلى 25 ديسمبر 2026' },
  en: { month: 'Month', week: 'Week', day: 'Day', agenda: 'List', today: 'Today', earlier: 'Earlier', later: 'Later', title: 'December 2026', january: 'January 2027', order: 'Deliver order 1042', drive: 'Drive to Alexandria', count: 'Count the stock', more: '2 more', record: 'Open the record', none: 'No events', detail: 'Cairo warehouse', four: '4 events', first: 'Saturday', next: 'ArrowRight', from: 'From 24 December 2026', to: 'To 25 December 2026' },
} as const;

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];
  const open = (name = 'event-calendar', options = {}) => openExample(browser, server, name, lang, { viewport: { width: 1200, height: 800 }, ...options });
  const period = (page: Page, wanted: string) => page.waitForFunction(value => document.querySelector<HTMLElement>('[data-period]')!.dataset['period'] === value, wanted);
  const view = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check({ force: true });
  const heading = (page: Page, name: string) => page.getByRole('heading', { level: 2, name, exact: true }).waitFor();
  const focused = (page: Page) => page.evaluate(() => document.activeElement?.querySelector('bdi')?.textContent);

  test('the month starts on the first day of the week and marks today', async () => {
    const page = await open();
    await heading(page, w.title);
    await period(page, '2026-12-01 2026-12-31');
    expect(await page.getByRole('columnheader').first().innerText()).toBe(w.first);
    const today = page.locator('[aria-current="date"]');
    expect(await today.count()).toBe(1);
    expect(await today.textContent()).toContain(w.four);
    await page.close();
  });

  test('earlier, later and today move the period, and its events are asked for', async () => {
    const page = await open();
    await page.getByRole('button', { name: w.later }).click();
    await heading(page, w.january);
    await period(page, '2027-01-01 2027-01-31');
    await page.getByRole('button', { name: w.today, exact: true }).click();
    await period(page, '2026-12-01 2026-12-31');
    await view(page, w.week);
    await period(page, '2026-12-19 2026-12-25');
    await page.getByRole('button', { name: w.earlier }).click();
    await period(page, '2026-12-12 2026-12-18');
    await view(page, w.day);
    await period(page, '2026-12-15 2026-12-15');
    await page.close();
  });

  test('an event opens with its time and a link to its record, and gives the focus back', async () => {
    const page = await open();
    const event = page.getByRole('button', { name: w.order });
    await event.click();
    const panel = page.getByRole('dialog');
    expect(await panel.innerText()).toContain('09:00 – 10:30');
    expect(await panel.innerText()).toContain(w.detail);
    expect(await panel.getByRole('link', { name: w.record }).getAttribute('href')).toBe('#order-1042');
    await page.keyboard.press('Escape');
    expect(await event.evaluate(element => element === document.activeElement)).toBe(true);
    await page.close();
  });

  test('an event over midnight tells both ends, and shows its time only where it starts', async () => {
    const page = await open();
    const both = page.getByRole('button', { name: w.drive });
    expect(await both.count()).toBe(2);
    expect(await both.first().innerText()).toContain('22:00');
    expect(await both.last().innerText()).not.toMatch(/\d/);
    await both.last().click();
    const panel = page.getByRole('dialog');
    expect(await panel.innerText()).toMatch(new RegExp(`${w.from}[^\\d]*22:00[^]*${w.to}[^\\d]*06:00`));
    await page.close();
  });

  test('a full day says how many more there are and opens them', async () => {
    const page = await open();
    await page.getByRole('button', { name: w.more }).click();
    await period(page, '2026-12-22 2026-12-22');
    expect(await page.locator('.lz-hours .lz-event').count()).toBe(4);
    await page.close();
  });

  test('arrows move through the days and on into the next month', async () => {
    const page = await open();
    expect(await page.locator('.lz-month-day[tabindex="0"]').count()).toBe(1);
    await page.locator('.lz-month-day[tabindex="0"]').focus();
    await page.keyboard.press(w.next);
    expect(await focused(page)).toBe('23');
    await page.keyboard.press('ArrowUp');
    expect(await focused(page)).toBe('16');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await heading(page, w.january);
    expect(await focused(page)).toBe('6');
    await page.close();
  });

  test('the week opens at the working hours, with events at the same time side by side', async () => {
    const page = await open('event-week');
    const box = page.locator('.lz-hours');
    expect(await box.evaluate(element => element.scrollTop)).toBeGreaterThan(300);
    const at = async (index: number) => (await page.locator('.lz-hours [aria-labelledby$="2026-12-22"] ol .lz-event').nth(index).boundingBox())!;
    const [order, call] = [await at(0), await at(1)];
    expect(order.width).toBeCloseTo(call.width, 0);
    expect(call.y - order.y).toBeCloseTo(24, 0);
    expect(order.height).toBeCloseTo(70, 0);
    expect(lang === 'ar' ? call.x + call.width <= order.x : order.x + order.width <= call.x).toBe(true);
    /* The present time, a quarter past ten in Cairo, only on the day it is, and not in the way of a press. */
    const line = await page.locator('.lz-hours ol').evaluateAll(lists => lists.map(list => ({ day: list.parentElement!.getAttribute('aria-labelledby')!.slice(-10), top: getComputedStyle(list, '::after').content === 'none' ? null : parseFloat(getComputedStyle(list, '::after').top) / list.clientHeight, press: getComputedStyle(list, '::after').pointerEvents })).filter(list => list.top !== null));
    expect(line).toEqual([{ day: '2026-12-22', top: expect.closeTo(10.25 / 24, 3), press: 'none' }]);
    /* The names of the days stay in sight. */
    const [frame, head] = [await box.boundingBox(), await page.locator('.lz-hours header').first().boundingBox()];
    expect(head!.y - frame!.y).toBeLessThan(3);
    await page.close();
  });

  test('a phone shows how many events a day has, opens the day, and the week starts at the chosen day', async () => {
    const page = await open('event-calendar', { viewport: { width: 390, height: 800 } });
    expect(await page.locator('.lz-event:visible').count()).toBe(0);
    expect(await page.locator('[aria-current="date"] .lz-month-count').innerText()).toContain('4');
    const day = page.locator('[aria-current="date"]');
    expect((await day.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await day.click();
    await period(page, '2026-12-22 2026-12-22');
    await view(page, w.week);
    const [frame, names, chosen] = [await page.locator('.lz-hours').boundingBox(), await page.locator('.lz-hours-names').boundingBox(), await page.locator('.lz-hours [aria-labelledby$="2026-12-22"]').boundingBox()];
    expect(lang === 'ar' ? names!.x - chosen!.x - chosen!.width : chosen!.x - names!.x - names!.width).toBeCloseTo(0, 0);
    expect(frame!.width).toBeLessThanOrEqual(390);
    /* Nothing of a day lies on the next one. */
    const right = await page.locator('.lz-hours [aria-labelledby$="2026-12-22"] .lz-event').evaluateAll(all => all.every(one => one.getBoundingClientRect().width <= one.closest('section')!.clientWidth));
    expect(right).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.close();
  });

  test('on paper the events stay and the buttons go', async () => {
    const page = await open();
    await page.evaluate(() => new Promise(done => {
      document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', media: 'print', href: '/src/Lozema.Core/dist/lozema-print.css', onload: done }));
    }));
    await page.emulateMedia({ media: 'print' });
    /* A4 is narrower than a tablet, but paper cannot be pressed to open a day. */
    await page.setViewportSize({ width: 700, height: 1000 });
    expect(await page.locator('.lz-event:visible').count()).toBe(8);
    expect(await page.getByRole('button', { name: w.more }).isVisible()).toBe(true);
    expect(await page.getByRole('columnheader').first().innerText()).toBe(w.first);
    expect(await page.getByRole('button', { name: w.today, exact: true }).isVisible()).toBe(false);
    await page.emulateMedia({ media: 'screen' });
    await view(page, w.week);
    await page.emulateMedia({ media: 'print' });
    expect(await page.locator('.lz-hours .lz-event').evaluateAll(all => all.length === 9 && all.every(one => one.getBoundingClientRect().right <= 700 && one.getBoundingClientRect().left >= 0))).toBe(true);
    await page.close();
  });

  test('the list leaves out days without events, and says when there are none', async () => {
    const page = await open('event-list');
    expect(await page.locator('.lz-agenda > li').count()).toBe(5);
    await page.close();
    const empty = await open('event-calendar-empty');
    await empty.getByRole('heading', { name: w.none }).waitFor();
    expect(await empty.locator('.lz-events').getAttribute('aria-busy')).toBe('true');
    await empty.close();
  });

  const said = (page: Page, wanted: string) => page.waitForFunction(value => document.querySelector<HTMLElement>('[data-said]')!.dataset['said'] === value, wanted);
  const middle = async (page: Page, selector: string) => { const { x, y, width, height } = (await page.locator(selector).first().boundingBox())!; return { x: x + width / 2, y: y + height / 2 }; };
  const drag = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 3 });
    await page.mouse.move(to.x, to.y, { steps: 3 });
    await page.mouse.up();
  };

  test('the mouse moves an event to another day, and the hour stays', async () => {
    const page = await open('event-edit');
    await drag(page, await middle(page, '[data-event="a"]'), await middle(page, '[data-day="2026-12-15"]'));
    await said(page, 'a 2026-12-15T09:00 2026-12-15T10:30');
    /* The drag opened nothing. */
    expect(await page.getByRole('dialog').count()).toBe(0);
    await drag(page, await middle(page, '[data-day="2026-12-23"] [data-event="e"]'), await middle(page, '[data-day="2026-12-16"]'));
    await said(page, 'e 2026-12-16 2026-12-18');
    await page.close();
  });

  test('the end of an event is stretched alone, and never before its start', async () => {
    const page = await open('event-edit');
    await drag(page, await middle(page, '[data-day="2026-12-25"] [data-event="e"] .lz-event-end'), await middle(page, '[data-day="2026-12-28"]'));
    await said(page, 'e 2026-12-23 2026-12-28');
    await drag(page, await middle(page, '[data-day="2026-12-28"] [data-event="e"] .lz-event-end'), await middle(page, '[data-day="2026-12-20"]'));
    await said(page, 'e 2026-12-23 2026-12-23');
    await page.close();
  });

  test('what the person may not move stays, and Escape ends a drag', async () => {
    const week = await open('event-edit-week');
    await drag(week, await middle(week, '[data-event="b"]'), await middle(week, '[data-day="2026-12-23"] .lz-hours-grid'));
    await week.locator('[data-event="b"] .lz-event').focus();
    await week.keyboard.press(`Alt+${w.next}`);
    expect(await week.locator('[data-day="2026-12-22"] [data-event="b"]').count()).toBe(1);
    expect(await week.locator('.lz-event-moved').count()).toBe(0);
    expect(await week.locator('[data-said]').getAttribute('data-said')).toBe('');
    await week.close();
    const page = await open('event-edit');
    const from = await middle(page, '[data-event="f"]');
    const to = await middle(page, '[data-day="2026-12-15"]');
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 4 });
    /* It is drawn a moment after the mouse has moved. */
    await page.locator('[data-day="2026-12-15"] [data-event="f"]').waitFor();
    await page.keyboard.press('Escape');
    await page.mouse.up();
    expect(await page.locator('[data-day="2026-12-15"] [data-event="f"]').count()).toBe(0);
    await page.close();
  });

  test('the keys move and stretch an event, over the end of the month too, and Enter keeps it', async () => {
    const page = await open('event-edit');
    await page.locator('[data-day="2026-12-23"] [data-event="e"] .lz-event').focus();
    await page.keyboard.press(`Alt+${w.next}`);
    await page.keyboard.press('Alt+ArrowDown');
    expect(await page.evaluate(() => document.activeElement?.closest<HTMLElement>('[data-event]')?.dataset['event'])).toBe('e');
    expect(await page.evaluate(() => document.activeElement?.closest<HTMLElement>('[data-day]')?.dataset['day'])).toBe('2026-12-31');
    await page.waitForFunction(() => document.querySelector('.lz-events > output')!.textContent!.includes('31'));
    await page.keyboard.press(`Alt+${w.next}`);
    await heading(page, w.january);
    expect(await page.locator('[data-said]').getAttribute('data-said')).toBe('');
    await page.keyboard.press(`Alt+Shift+${w.next}`);
    await page.keyboard.press('Enter');
    await said(page, 'e 2027-01-01 2027-01-04');
    /* Escape takes back what was not kept. */
    await page.locator('[data-day="2027-01-01"] [data-event="e"] .lz-event').focus();
    await page.keyboard.press('Alt+ArrowDown');
    await page.keyboard.press('Escape');
    expect(await page.locator('[data-day="2027-01-01"] [data-event="e"]').count()).toBe(1);
    expect(await page.locator('[data-said]').getAttribute('data-said')).toBe('e 2027-01-01 2027-01-04');
    await page.close();
  });

  test('among the hours the mouse and the keys move by a quarter of an hour', async () => {
    const page = await open('event-edit-week');
    const grid = (await page.locator('[data-day="2026-12-23"] .lz-hours-grid').boundingBox())!;
    const from = await middle(page, '[data-event="c"]');
    await drag(page, from, { x: grid.x + grid.width / 2, y: from.y + (grid.height / 24) * 1.25 });
    await said(page, 'c 2026-12-23T13:15 -');
    await drag(page, await middle(page, '[data-event="a"] .lz-event-end'), { x: from.x, y: (await middle(page, '[data-event="a"] .lz-event-end')).y + grid.height / 24 });
    await said(page, 'a 2026-12-22T09:00 2026-12-22T11:30');
    await page.locator('[data-event="c"] .lz-event').focus();
    await page.keyboard.press('Alt+ArrowUp');
    await page.keyboard.press('Enter');
    await said(page, 'c 2026-12-23T13:00 -');
    await page.close();
  });

  test('something new begins on a day or at an hour, by mouse and keyboard', async () => {
    const page = await open('event-edit');
    await page.locator('.lz-month-day[tabindex="0"]').focus();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await said(page, 'new 2026-12-15');
    await page.close();
    const week = await open('event-edit-week');
    const grid = (await week.locator('[data-day="2026-12-21"] .lz-hours-grid').boundingBox())!;
    await week.mouse.click(grid.x + 20, grid.y + (grid.height / 24) * 10.6);
    await said(week, 'new 2026-12-21T10:30');
    await week.close();
  });

  test('days off have a name, and a sign is told in words', async () => {
    const page = await open('event-edit');
    expect(await page.locator('.lz-day-off').count()).toBe(9);
    expect(await page.locator('[data-day="2026-12-24"] .lz-day-name').innerText()).toBe(lang === 'ar' ? 'إجازة' : 'Holiday');
    expect(await page.locator('[data-event="d"] .lz-event').getAttribute('aria-label')).toContain(lang === 'ar' ? 'متأخر' : 'Overdue');
    await page.close();
  });
});
