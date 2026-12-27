import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { watchRequests } from '../lib/quiet';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* The scheduler and the Gantt chart: moving with the mouse, the keyboard and a finger, and what is said about it. */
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
  /* Only the example, without the page of the library around it. A scene is one state of it, `props` are properties as in the playground. */
  const open = async (name: string, { scene = '', props = {}, ...options }: Parameters<Browser['newPage']>[0] & { scene?: string; props?: Record<string, unknown> } = {}) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 900 }, reducedMotion: 'reduce', ...options });
    const given = Object.entries(props).map(([key, value]) => `&p.${key}=${encodeURIComponent(JSON.stringify(value))}`).join('');
    const quiet = watchRequests(page);
    await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}${scene && `&scene=${encodeURIComponent(scene)}`}${given}`);
    await quiet();
    await page.locator('[data-stage] > *').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    return page;
  };

  const said = (page: Page, text: string) => page.getByRole('status').filter({ hasText: text }).first().waitFor({ state: 'attached' });
  const event = (page: Page, title: string) => page.locator('[data-event] > button', { hasText: title });
  const middle = async (page: Page, selector: string) => {
    const { x, y, width, height } = (await page.locator(selector).boundingBox())!;
    return { x: x + width / 2, y: y + height / 2, width, height };
  };
  const pull = async (page: Page, selector: string, dx: number, dy = 0) => {
    const { x, y } = await middle(page, selector);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 3 });
    await page.mouse.move(x + dx, y + dy, { steps: 3 });
  };
  /* Later is to the left in Arabic. */
  const later = lang === 'ar' ? -1 : 1;
  const [forward, backward] = lang === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  const shipment = t('استلام شحنة', 'Receive a shipment');
  const hour = async (page: Page) => (await page.locator('.lz-plan-track').first().boundingBox())!.width / 10;

  test('scheduler: the mouse moves an event to another hour and person, and Escape puts it back', async ({ expect: within }) => {
    const page = await open('Scheduler');
    const first = '[data-event="1 2026-12-22"]';
    const width = await hour(page);
    const down = (await middle(page, 'tr[data-row=huda]')).y - (await middle(page, first)).y;
    await pull(page, first, later * width * 2, down);
    await page.locator('tr[data-row=huda] .lz-plan-wish', { hasText: '11:00 – 13:00' }).waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.lz-plan-wish').waitFor({ state: 'detached' });
    await page.mouse.up();
    await said(page, shipment);
    within(await page.locator(`tr[data-row=sara] ${first}`).innerText()).toContain('09:00');
    await pull(page, first, later * width * 2, down);
    await page.mouse.up();
    await page.locator(`tr[data-row=huda] ${first}`, { hasText: '11:00' }).waitFor();
    /* The press that ends a move opens nothing. */
    within(await page.locator('[popover]:popover-open').count()).toBe(0);
    await page.close();
  });

  test('scheduler: an end is pulled in steps, and never past the start', async () => {
    const page = await open('Scheduler');
    const end = '[data-event="2 2026-12-22"] > [data-end=end]';
    const width = await hour(page);
    await pull(page, end, later * width * 0.55);
    await page.locator('.lz-plan-wish', { hasText: '13:00 – 15:00' }).waitFor();
    await page.mouse.move(later > 0 ? 200 : 700, (await middle(page, end)).y, { steps: 3 });
    await page.locator('.lz-plan-wish', { hasText: '13:00 – 13:15' }).waitFor();
    await page.mouse.up();
    await event(page, t('جرد الرف 4', 'Count shelf 4')).click();
    await page.locator('[popover]:popover-open').getByText('13:00 – 13:15').waitFor();
    await page.close();
  });

  test('scheduler: the keyboard moves, stretches and changes the row, and the focus goes along', async ({ expect: within }) => {
    const page = await open('Scheduler');
    await event(page, shipment).focus();
    await page.keyboard.press(`Alt+${forward}`);
    await event(page, shipment).filter({ hasText: '09:15' }).waitFor();
    await page.keyboard.press(`Alt+${backward}`);
    await event(page, shipment).filter({ hasText: '09:00' }).waitFor();
    await page.keyboard.press(`Alt+Shift+${forward}`);
    await said(page, '09:00 – 11:15');
    await page.keyboard.press('Alt+ArrowDown');
    await page.locator('tr[data-row=omar]', { hasText: shipment }).waitFor();
    await within.poll(() => page.evaluate(() => document.activeElement?.closest('tr')?.dataset['row'])).toBe('omar');
    within(await page.evaluate(() => document.activeElement?.textContent)).toContain(shipment);
    await page.close();
  });

  test('scheduler: without dragging or shortcuts, the details of an event do the same', async ({ expect: within }) => {
    const page = await open('Scheduler');
    await event(page, shipment).click();
    const box = page.locator('[popover]:popover-open');
    await box.getByRole('button', { name: t('أبكر', 'Earlier') }).click();
    await event(page, shipment).filter({ hasText: '08:45' }).waitFor();
    within(await box.isVisible()).toBe(true);
    await box.getByRole('button', { name: t('أطول', 'Longer') }).click();
    await box.filter({ hasText: '08:45 – 11:00' }).waitFor();
    await box.getByRole('combobox').selectOption('huda');
    await page.locator('tr[data-row=huda]', { hasText: shipment }).waitFor();
    await page.close();
  });

  test('scheduler: a week moves whole days, keeps the hours, and what is fixed stays', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'view=week' });
    const offer = t('عرض للعميل', 'Offer to a customer');
    await event(page, offer).focus();
    await page.keyboard.press(`Alt+${forward}`);
    const days = () => page.locator('tr[data-row=large] > td').evaluateAll(cells => cells.findIndex(cell => cell.querySelector('[data-event]')));
    await within.poll(days).toBe(3);
    const from = await middle(page, '[data-event="offer 2026-12-23"]');
    const { x } = await middle(page, 'thead [data-day="2026-12-21"]');
    await pull(page, '[data-event="offer 2026-12-23"]', x - from.x);
    await page.mouse.up();
    await within.poll(days).toBe(1);
    within(await event(page, offer).innerText()).toContain('13:00');
    await event(page, t('اجتماع يومي', 'Daily meeting')).first().focus();
    await page.keyboard.press(`Alt+${forward}`);
    await page.keyboard.press('Alt+ArrowUp');
    within(await page.locator('tr[data-row=small] [data-event]').count()).toBe(5);
    await page.locator('thead button').first().click();
    await page.locator('.lz-plan-day').waitFor();
    within(await page.locator('[data-event]').count()).toBe(1);
    await page.close();
  });

  test('scheduler: a month shows events over whole days and moves them by days, whatever part was taken', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'view=month' });
    const day = (await page.locator('thead [data-day]').first().boundingBox())!.width;
    const count = event(page, t('جرد المخزن', 'Stock count'));
    within(Math.round((await count.boundingBox())!.width / day)).toBe(3);
    await page.getByRole('heading', { name: t('ديسمبر 2026', 'December 2026') }).waitFor();
    /* Omar's bar of two days, taken at its second day. */
    const repair = event(page, t('صيانة الرافعة', 'Forklift service'));
    const { x, y, width, height } = (await repair.boundingBox())!;
    const from = lang === 'ar' ? x + width / 4 : x + (width * 3) / 4;
    await page.mouse.move(from, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(from + (later * day) / 2, y + height / 2, { steps: 3 });
    await page.mouse.move(from + later * day, y + height / 2, { steps: 3 });
    await page.mouse.up();
    await said(page, t('23 ديسمبر 2026', '23 December 2026'));
    within(await page.locator('[data-event="repair 2026-12-23"]').count()).toBe(1);
    await page.getByRole('button', { name: t('التالي', 'Later') }).click();
    await page.getByRole('heading', { name: t('يناير 2027', 'January 2027') }).waitFor();
    within(await page.locator('thead [data-day]').count()).toBe(31);
    await page.close();
  });

  test('scheduler: an event is copied with the mouse and Ctrl, and the first one stays', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'view=month' });
    const day = (await page.locator('thead [data-day]').first().boundingBox())!.width;
    await page.keyboard.down('Control');
    await pull(page, '[data-event="visit 2026-12-22"]', later * day);
    await page.locator('.lz-plan-wish', { hasText: '+' }).waitFor();
    await page.mouse.up();
    await page.keyboard.up('Control');
    await said(page, t('نُسخ «زيارة عميل»', 'Copied “Customer visit”'));
    within(await event(page, t('زيارة عميل', 'Customer visit')).count()).toBe(2);
    within(await page.locator('[data-event="visit 2026-12-22"]').count()).toBe(1);
    /* Without a place for copies Ctrl changes nothing: it is moved. */
    const other = await open('Scheduler');
    await other.keyboard.down('Control');
    await pull(other, '[data-event="1 2026-12-22"]', later * await hour(other));
    await other.mouse.up();
    await said(other, shipment);
    within(await event(other, shipment).count()).toBe(1);
    await other.close();
    await page.close();
  });

  test('scheduler: an event is copied with the keyboard, also one that may not be moved', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'view=month' });
    const shelves = t('نقل الأرفف', 'Move the shelves');
    await event(page, shelves).focus();
    await page.keyboard.press('Enter');
    const box = page.locator('[popover]:popover-open');
    const copy = box.getByRole('button', { name: t('نسخ الموعد', 'Copy the event') });
    await copy.waitFor();
    within(await box.getByRole('button', { name: t('يوم أبعد', 'One day later') }).count()).toBe(0);
    /* It goes on into a second day. */
    await box.getByText(t('23 ديسمبر 2026 – 24 ديسمبر 2026', '23 December 2026 – 24 December 2026')).waitFor();
    const isAt = () => copy.evaluate(element => element === document.activeElement);
    for (let at = 0; at < 8 && !(await isAt()); at++) await page.keyboard.press('Tab');
    within(await isAt()).toBe(true);
    await page.keyboard.press('Enter');
    await said(page, t('نُسخ «نقل الأرفف»: 24 ديسمبر 2026', 'Copied “Move the shelves”: 24 December 2026'));
    within(await event(page, shelves).count()).toBe(2);
    await page.keyboard.press('Escape');
    within(await event(page, shelves).first().evaluate(element => element === document.activeElement)).toBe(true);
    await page.close();
  });

  test('scheduler: each row has its own closed hours, and days off are named', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'hours' });
    const share = (row: string) => page.locator(`tr[data-row=${row}] > .lz-plan-ground`).evaluate(cell => ['--lz-min', '--lz-value'].map(name => Number.parseFloat(getComputedStyle(cell).getPropertyValue(name))));
    within(await share('mona')).toEqual([0, 50]);
    within(await share('ali')).toEqual([50, 100]);
    within(await share('nour')).toEqual([100, 100]);
    within(await page.getByRole('rowheader', { name: t('منى', 'Mona') }).innerText()).toContain('08:00 – 13:00');
    within(await page.getByRole('rowheader', { name: t('نور', 'Nour') }).innerText()).toContain(t('إجازة', 'Leave'));
    const month = await open('Scheduler', { scene: 'view=month' });
    /* Huda works on four days a week, the others on five. The holiday is closed for all, the leave only for Omar. */
    const closed = (row: string) => month.locator(`tr[data-row=${row}] .lz-plan-off`).count();
    within([await closed('sara'), await closed('omar'), await closed('huda')]).toEqual([9, 11, 13]);
    await month.getByRole('columnheader', { name: t('عطلة رسمية', 'Public holiday') }).waitFor();
    await month.close();
    await page.close();
  });

  test('scheduler: read only has nothing that moves', async ({ expect: within }) => {
    const page = await open('Scheduler', { scene: 'read-only' });
    await page.locator('[data-event] > button').focus();
    await page.keyboard.press(`Alt+${forward}`);
    await pull(page, '[data-event]', 120);
    within(await page.locator('.lz-plan-wish').count()).toBe(0);
    await page.mouse.up();
    within(await page.locator('[data-event] > button').innerText()).toContain('13:00');
    within(await page.locator('[data-event] fieldset').count()).toBe(0);
    await page.close();
  });

  /* Only this engine can send real touches. */
  test.skipIf(engine !== 'chromium')('scheduler: a finger that rests moves an event', async () => {
    const page = await open('Scheduler', { hasTouch: true });
    const touch = await page.context().newCDPSession(page);
    const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const { x, y } = await middle(page, '[data-event="1 2026-12-22"]');
    await send('touchStart', x, y);
    await page.locator('.lz-plan-busy').waitFor();
    const width = await hour(page);
    await send('touchMove', x + later * width * 0.5, y);
    await send('touchMove', x + later * width, y);
    await page.locator('.lz-plan-wish', { hasText: '10:00 – 12:00' }).waitFor();
    await send('touchEnd');
    await event(page, shipment).filter({ hasText: '10:00' }).waitFor();
    await page.close();
  });

  const line = (page: Page, name: string) => page.locator('tbody tr').filter({ has: page.locator('.lz-gantt-name', { hasText: name }) });
  const paint = t('الدهان والإضاءة', 'Paint and light');
  const shelves = t('تركيب الرفوف', 'Put up the shelves');

  test('gantt: rows are walked, closed and opened with the arrows', async ({ expect: within }) => {
    const page = await open('GanttChart', { viewport: { width: 1200, height: 900 } });
    await page.locator('tr[tabindex="0"]').focus();
    await page.keyboard.press(backward!);
    await within.poll(() => page.locator('tbody tr').count()).toBe(5);
    within(await page.locator('tbody tr').first().getAttribute('aria-expanded')).toBe('false');
    await page.keyboard.press(forward!);
    await within.poll(() => page.locator('tbody tr').count()).toBe(7);
    await page.keyboard.press('ArrowDown');
    await within.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-level'))).toBe('2');
    await page.keyboard.press(backward!);
    await within.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-level'))).toBe('1');
    await page.keyboard.press('End');
    await within.poll(() => page.evaluate(() => document.activeElement?.textContent)).toContain(t('يوم الافتتاح', 'Opening day'));
    within(await page.locator('tr[tabindex="0"]').count()).toBe(1);
    await page.close();
  });

  test('gantt: a task moves by keys, menu and mouse, and an arrow turns red when it starts too early', async ({ expect: within }) => {
    const page = await open('GanttChart', { viewport: { width: 1200, height: 900 } });
    const dates = (name: string) => line(page, name).locator('.lz-gantt-dates bdi').textContent();
    within(await page.locator('svg > .lz-gantt-late').count()).toBe(0);
    await line(page, paint).focus();
    await page.keyboard.press(`Alt+${forward}`);
    await within.poll(() => dates(paint)).toBe('21/12/2026 – 01/01/2027');
    await page.keyboard.press(`Alt+Shift+${forward}`);
    await page.keyboard.press(`Alt+Shift+${forward}`);
    await within.poll(() => dates(paint)).toBe('21/12/2026 – 03/01/2027');
    await said(page, '21/12/2026 – 03/01/2027');
    /* The next one starts on the third, and stays where it was. */
    await within.poll(() => page.locator('svg > .lz-gantt-late').count()).toBe(1);
    within(await line(page, shelves).locator('.lz-gantt-dates').textContent()).toContain(paint);
    within(await dates(shelves)).toBe('03/01/2027 – 07/01/2027');
    await line(page, shelves).getByRole('button', { name: shelves }).click();
    await page.getByRole('menuitem', { name: t('يوم أبعد', 'One day later') }).click();
    await within.poll(() => dates(shelves)).toBe('04/01/2027 – 08/01/2027');
    await within.poll(() => page.locator('svg > .lz-gantt-late').count()).toBe(0);
    /* 14 pixels are one day. */
    await pull(page, '[data-bar=fill]', later * 42);
    await page.mouse.up();
    await within.poll(() => dates(t('ملء الرفوف', 'Fill the shelves'))).toBe('13/01/2027 – 17/01/2027');
    /* A phase takes its dates from its tasks, and cannot be pulled itself. */
    await within.poll(() => page.locator('tbody tr', { has: page.locator('[data-bar=stock]') }).locator('.lz-gantt-dates bdi').textContent()).toBe('04/01/2027 – 17/01/2027');
    within(await page.locator('[data-bar=stock].lz-gantt-free').count()).toBe(0);
    await page.close();
  });

  test('gantt: arrows meet the bars, on the side of the language', async ({ expect: within }) => {
    const page = await open('GanttChart', { viewport: { width: 1200, height: 900 } });
    const lease = (await page.locator('[data-bar=lease]').boundingBox())!;
    const next = (await page.locator('[data-bar=paint]').boundingBox())!;
    /* Both ends of the line itself. Its box would also hold the head of the arrow. */
    const [first, last] = await page.locator('.lz-gantt-marks > svg > path').first().evaluate((arrow: SVGPathElement) => [0, arrow.getTotalLength()].map(at => {
      const { x, y } = arrow.getPointAtLength(at).matrixTransform(arrow.getScreenCTM()!);
      return { x, y };
    }));
    within(Math.abs(first!.x - (lang === 'ar' ? lease.x : lease.x + lease.width))).toBeLessThan(1.5);
    within(Math.abs(last!.x - (lang === 'ar' ? next.x + next.width : next.x))).toBeLessThan(1.5);
    within(Math.abs(first!.y - (lease.y + lease.height / 2))).toBeLessThan(1.5);
    within(Math.abs(last!.y - (next.y + next.height / 2))).toBeLessThan(1.5);
    await page.close();
  });

  test('gantt: the arrows stay at the rows in a page with its own look of tables', async ({ expect: within }) => {
    const page = await open('GanttChart');
    await page.addStyleTag({ content: '.site-stage td, .site-stage th { padding-block: 4px }' });
    const [marks, rows] = [(await page.locator('.lz-gantt-marks').boundingBox())!, (await page.locator('.lz-gantt tbody').boundingBox())!];
    within([marks.y - rows.y, marks.height - rows.height].every(off => Math.abs(off) < 0.6), `${marks.y}+${marks.height}, ${rows.y}+${rows.height}`).toBe(true);
    await page.close();
  });

  test('gantt: a narrow place shows the dates as words, and the menu still moves', async ({ expect: within }) => {
    const page = await open('GanttChart', { viewport: { width: 390, height: 900 } });
    within(await page.locator('.lz-gantt-track').first().isVisible()).toBe(false);
    within(await line(page, paint).locator('.lz-gantt-dates').isVisible()).toBe(true);
    within(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await line(page, paint).getByRole('button', { name: paint }).click();
    await page.getByRole('menuitem', { name: t('أطول بيوم', 'One day longer') }).click();
    await line(page, paint).filter({ hasText: '20/12/2026 – 01/01/2027' }).waitFor();
    await page.close();
  });

  /* CX-40. */
  const links = async (width = 1250) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${server.url}/${lang}/stage/GanttChart.html#language=${lang}&scene=links`);
    await page.locator('.lz-gantt tbody tr').nth(3).waitFor();
    return page;
  };
  const guide = t('كتابة الدليل', 'Write the guide');
  const translate = t('ترجمته', 'Translate it');
  const print = t('الطباعة', 'Printing');
  const support = t('الدعم القديم', 'The old support');
  const notes = (page: Page, name: string) => line(page, name).locator('.lz-gantt-dates .lz-muted').innerText();

  test('gantt: all four kinds of links meet the right ends, are read out, and one that is broken is named', async ({ expect: within }) => {
    const page = await links();
    const ends = await page.locator('.lz-gantt-marks > svg > path').evaluateAll(paths => (paths as SVGPathElement[]).map(arrow => [0, arrow.getTotalLength()].map(at => arrow.getPointAtLength(at).matrixTransform(arrow.getScreenCTM()!).x)));
    const edge = async (id: string, end: 'start' | 'end') => {
      const box = (await page.locator(`[data-bar=${id}]`).boundingBox())!;
      return (end === 'start') === (lang === 'en') ? box.x : box.x + box.width;
    };
    const wanted = [['write', 'start', 'translate', 'start'], ['write', 'end', 'translate', 'end'], ['translate', 'end', 'print', 'start'], ['print', 'start', 'support', 'end']] as const;
    within(ends).toHaveLength(4);
    for (const [index, [from, out, to, into]] of wanted.entries()) {
      within(Math.abs(ends[index]![0]! - await edge(from, out)), `${from} ${out}`).toBeLessThan(1.5);
      within(Math.abs(ends[index]![1]! - await edge(to, into)), `${to} ${into}`).toBeLessThan(1.5);
    }
    within(await notes(page, translate)).toContain(t('بعد بداية: كتابة الدليل (الفاصل: 3 أيام) · ينتهي بعد نهاية: كتابة الدليل (الفاصل: يومان)', 'After the start of: Write the guide (3 days apart) · Ends after the end of: Write the guide (2 days apart)'));
    within(await notes(page, support)).toContain(t('ينتهي بعد بداية: الطباعة', 'Ends after the start of: Printing'));
    within(await notes(page, guide)).toContain(t('بلا عمل: يوم', 'without work: 1 day'));
    within(await page.locator('svg > .lz-gantt-late').count()).toBe(0);
    /* Two days have to pass between them. One day earlier there is only one. */
    await line(page, print).focus();
    await page.keyboard.press(`Alt+${backward}`);
    await within.poll(() => notes(page, print)).toContain(t('يبدأ قبل أن ينتهي: ترجمته', 'Starts before the end of: Translate it'));
    within(await page.locator('svg > .lz-gantt-late').count()).toBe(1);
    await page.close();
  });

  test('gantt: a link is made, changed and removed with the keyboard, and none that closes a circle is offered', async ({ expect: within }) => {
    const page = await links();
    await line(page, guide).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByText(t('لا تنتظر هذه المهمة شيئًا.', 'This task waits for nothing.')).waitFor();
    await dialog.getByRole('button', { name: t('رابط جديد', 'New link') }).press('Enter');
    const first = dialog.getByRole('combobox', { name: t('تنتظر المهمة', 'Waits for') });
    await within.poll(() => first.evaluate(field => field === document.activeElement)).toBe(true);
    await page.keyboard.press('ArrowDown');
    /* All others wait for this one already. */
    within(await page.locator('[role=option]').count()).toBe(0);
    await page.keyboard.press('Escape');
    await dialog.getByRole('button', { name: t('حفظ', 'Save') }).click();
    await dialog.getByText(t('اختر المهمة.', 'Choose the task.')).waitFor();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.close();

    const other = await links();
    await line(other, support).focus();
    await other.keyboard.press('Tab');
    await other.keyboard.press('Enter');
    await other.keyboard.press('End');
    await other.keyboard.press('Enter');
    const box = other.getByRole('dialog');
    await box.getByRole('button', { name: t('رابط جديد', 'New link') }).press('Enter');
    await other.keyboard.type(translate);
    await other.keyboard.press('ArrowDown');
    await other.keyboard.press('Enter');
    const region = box.getByRole('region', { name: translate });
    await region.getByRole('combobox', { name: t('كيف', 'How') }).selectOption('startToStart');
    await region.getByRole('textbox', { name: t('أيام بينهما', 'Days between') }).fill('-2');
    await box.getByRole('button', { name: t('إزالة الرابط مع: الطباعة', 'Remove the link to: Printing') }).press('Enter');
    await box.getByRole('button', { name: t('حفظ', 'Save') }).press('Enter');
    await within.poll(() => notes(other, support)).toContain(t('بعد بداية: ترجمته (التداخل: يومان)', 'After the start of: Translate it (overlap of 2 days)'));
    within(await notes(other, support)).not.toContain(print);
    await said(other, t('تغيّرت روابط', 'were changed'));
    await other.close();
  });

  test('gantt: a link is pulled from one end to another, and a circle is refused in words', async ({ expect: within }) => {
    const page = await links();
    const pointOf = async (selector: string, at = 0.5) => {
      const box = (await page.locator(selector).boundingBox())!;
      return [box.x + box.width * at, box.y + box.height / 2] as const;
    };
    const pullLink = async (from: string, to: string, at: number) => {
      await page.mouse.move(...await pointOf(from));
      await page.mouse.down();
      await page.mouse.move(...await pointOf(to, at), { steps: 6 });
    };
    const startSide = lang === 'ar' ? 0.8 : 0.2;
    /* The old support waits for the start of the guide, with its own start. */
    await pullLink('[data-bar=write] ~ [data-tie=start]', '[data-bar=support]', startSide);
    within(await page.locator('.lz-gantt-marks > svg > path').count()).toBe(5);
    await page.mouse.up();
    await within.poll(() => notes(page, support)).toContain(t('بعد بداية: كتابة الدليل', 'After the start of: Write the guide'));
    await pullLink('[data-bar=support] ~ [data-tie=end]', '[data-bar=write]', startSide);
    within(await page.locator('svg > .lz-gantt-late').count()).toBe(1);
    await page.mouse.up();
    await said(page, t('تنتظرها من قبل', 'which waits for it already'));
    within(await page.locator('.lz-gantt-marks > svg > path').count()).toBe(5);
    /* Escape gives it up. */
    await pullLink('[data-bar=translate] ~ [data-tie=end]', '[data-bar=support]', startSide);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await within.poll(() => page.locator('.lz-gantt-marks > svg > path').count()).toBe(5);
    await page.close();
  });

  test('gantt: a row has its own days without work', async ({ expect: within }) => {
    const page = await links();
    const [rows, marks] = [await page.locator('.lz-gantt tbody tr').evaluateAll(all => all.map(row => row.getBoundingClientRect().top)), await page.locator('.lz-gantt-off').evaluateAll(all => all.map(mark => mark.getBoundingClientRect()).map(({ top, height }) => [top, height]))];
    const own = marks.filter(([top]) => Math.abs(top! - rows[0]!) < 1.5);
    within(own.length).toBe(3);
    within(marks.filter(([top]) => Math.abs(top! - rows[1]!) < 1.5).length).toBe(6);
    within(own.every(([, height]) => Math.abs(height! - (rows[1]! - rows[0]!)) < 1.5)).toBe(true);
    await page.close();
  });

  /* CX-45: a calculation proposes, and a person decides. */
  test('gantt: new dates are shown with what they change, and nothing moves before a yes', async ({ expect: within }) => {
    const page = await browser.newPage({ viewport: { width: 1250, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/GanttChart.html#language=${lang}&scene=new-dates`);
    const dialog = page.getByRole('dialog');
    const late = () => page.locator('.lz-gantt-wrong').count();
    /* The page of this state presses the button by itself. */
    await dialog.locator('li').first().waitFor();
    const lines = (await dialog.locator('li').allInnerTexts()).map(one => one.replaceAll(/[\u200e\u200f]/g, ''));
    within(lines).toEqual([
      t('الطلاء من 22/12/2026 إلى 27/12/2026، وتنتهي 29/12/2026', 'Paint the walls from 22/12/2026 to 27/12/2026, and ends 29/12/2026'),
      t('تركيب المكاتب من 27/12/2026 إلى 30/12/2026، وتنتهي 31/12/2026', 'Set up the desks from 27/12/2026 to 30/12/2026, and ends 31/12/2026'),
    ]);
    within(await dialog.innerText()).toContain(t('إخلاء المكتب، ثم الطلاء، ثم تركيب المكاتب', 'Empty the office, then Paint the walls, then Set up the desks'));
    within(await late()).toBeGreaterThan(0);
    await dialog.getByRole('button', { name: t('إلغاء', 'Cancel') }).click();
    within(await late()).toBeGreaterThan(0);
    await page.getByRole('button', { name: t('اقترح تواريخ جديدة', 'Propose new dates') }).click();
    await dialog.getByRole('button', { name: t('انقل المهام', 'Move the tasks') }).click();
    await within.poll(late).toBe(0);
    await page.getByRole('button', { name: t('اقترح تواريخ جديدة', 'Propose new dates') }).click();
    within(await dialog.innerText()).toContain(t('كل المهام في مواعيدها', 'Every task is where it should be'));
    await page.close();
  });
});
