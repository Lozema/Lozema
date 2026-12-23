import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* What stands above a grid and in its headers (IM-04.4): LZ-GRD-06, 07, 12 and 13. */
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
  ar: { query: 'بحث أو شروط', typed: 'a- الإجمالي>٤٠٠', wrong: 'لون:أحمر', wrongText: 'لا يوجد عمود باسم «لون». للبحث عن النص نفسه ضعه بين علامتي تنصيص.', badTyped: 'الإجمالي>كثير', badText: '«كثير» لا يصلح قيمة لعمود الإجمالي.', start: 'الحا', status: 'الحالة', done: 'مكتمل', over: 'الإجمالي: أكثر من 400', remove: 'إزالة الإجمالي: أكثر من 400', filter: 'تصفية الحالة', filterOn: 'تصفية الحالة، مفعّلة', filterTotal: 'تصفية الإجمالي', apply: 'تطبيق', clear: 'مسح', condition: 'الشرط', between: 'بين', from: 'من', to: 'إلى', endFirst: 'النهاية قبل البداية.', views: 'طرق العرض: العرض الأساسي', viewsChanged: 'طرق العرض: العرض الأساسي (معدّل)', saveNew: 'حفظ كعرض جديد', name: /^اسم العرض/, save: 'حفظ', needName: 'اكتب اسمًا للعرض.', cash: 'طلبات نقدية', same: 'يوجد عرض بهذا الاسم.', failed: 'تعذّر الاتصال.', mine: 'عرضي', team: 'حسب الحالة', undo: 'التراجع عن التغييرات', rename: 'إعادة التسمية', removeView: 'حذف العرض', prefix: 'طرق العرض: ', changed: ' (معدّل)', add: 'إضافة عمود', payment: 'الدفع', total: 'الإجمالي', earlier: 'نقل إلى الأمام', ungroup: 'إزالة من التجميع', full: 'الحد الأقصى 3 أعمدة', first: 'فتح القائمة بهذا العرض', isFirst: 'تفتح القائمة بهذا العرض' },
  en: { query: 'Search or conditions', typed: 'a- total>400', wrong: 'colour:red', wrongText: 'There is no column named "colour". To search for the text itself, put it in quotes.', badTyped: 'total>many', badText: '"many" is not a value for Total.', start: 'stat', status: 'Status', done: 'Done', over: 'Total: more than 400', remove: 'Remove Total: more than 400', filter: 'Filter Status', filterOn: 'Filter Status, on', filterTotal: 'Filter Total', apply: 'Apply', clear: 'Clear', condition: 'Condition', between: 'between', from: 'From', to: 'To', endFirst: 'The end is before the start.', views: 'Views: Standard view', viewsChanged: 'Views: Standard view (Changed)', saveNew: 'Save as a new view', name: /^Name of the view/, save: 'Save', needName: 'Enter a name for the view.', cash: 'Cash orders', same: 'There is a view with this name.', failed: 'No connection.', mine: 'Mine', team: 'By status', undo: 'Undo the changes', rename: 'Rename', removeView: 'Delete the view', prefix: 'Views: ', changed: ' (Changed)', add: 'Add a column', payment: 'Payment', total: 'Total', earlier: 'Move earlier', ungroup: 'Remove from the groups', full: 'At most 3 columns', first: 'Open the list with this view', isFirst: 'The list opens with this view' },
} as const;

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];
  const open = (name = 'grid-tools') => openExample(browser, server, name, lang, { viewport: { width: 1200, height: 900 } });
  const rows = (page: Page, wanted: string) => page.waitForFunction(value => document.querySelector<HTMLElement>('[data-rows]')!.dataset['rows'] === value, wanted);
  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  const query = (page: Page) => page.getByRole('combobox', { name: w.query });
  const choose = async (page: Page, menu: string, item: string) => {
    await button(page, menu).click();
    await page.getByRole('menu').getByText(item, { exact: true }).click();
  };
  const groups = (page: Page, wanted: string) => page.waitForFunction(value => [...document.querySelectorAll<HTMLElement>('[data-group]')].map(one => one.dataset['group']).join(' ') === value, wanted);

  test('conditions stand beside other filters, and clearing takes both away', async () => {
    const page = await open('grid-tools-filters');
    await query(page).fill(w.typed.replace('a- ', ''));
    await query(page).press('Enter');
    await page.getByLabel(w.payment, { exact: true }).selectOption('card');
    await rows(page, 'B-2001');
    /* One landmark for the search, not one in the other. */
    expect(await page.getByRole('search').count()).toBe(1);
    await button(page, lang === 'ar' ? 'مسح التصفية' : 'Clear filters').click();
    await rows(page, 'A-1101 A-1102 A-1103 B-2001 B-2002');
    expect(await query(page).inputValue()).toBe('');
    expect(await query(page).evaluate(input => input === document.activeElement)).toBe(true);
    await page.context().close();
  });

  test('a typed query filters on Enter, and each condition can be removed', async () => {
    const page = await open();
    await query(page).fill(w.typed);
    await query(page).press('Enter');
    await rows(page, 'A-1101 A-1103');
    expect(await page.locator('.lz-tag-list').innerText()).toContain(w.over);
    await button(page, w.remove).click();
    await rows(page, 'A-1101 A-1102 A-1103');
    expect(await query(page).inputValue()).toBe('a-');
    await page.close();
  });

  test('what cannot be understood is explained, and the list stays as it was', async () => {
    const page = await open();
    await query(page).fill(w.wrong);
    await query(page).press('Enter');
    await page.getByText(w.wrongText).waitFor();
    expect(await query(page).getAttribute('aria-invalid')).toBe('true');
    await query(page).fill(w.badTyped);
    expect(await page.getByText(w.wrongText).count()).toBe(0);
    await query(page).press('Enter');
    await page.getByText(w.badText).waitFor();
    await rows(page, 'A-1101 A-1102 A-1103 B-2001 B-2002');
    await page.close();
  });

  test('names and values are suggested, by key alone', async () => {
    const page = await open();
    await query(page).focus();
    await page.keyboard.type(w.start);
    await page.getByRole('option', { name: w.status }).waitFor();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.getByRole('option', { name: w.done }).waitFor();
    expect(await query(page).inputValue()).toBe(`${w.status}:`);
    await page.keyboard.press('ArrowUp');
    expect(await page.locator('.lz-option-active').innerText()).toBe(w.done);
    await page.keyboard.press('Enter');
    expect(await query(page).inputValue()).toBe(`${w.status}:${w.done} `);
    await page.keyboard.press('Escape');
    expect(await page.getByRole('option').count()).toBe(0);
    await page.keyboard.press('Enter');
    await rows(page, 'B-2001 B-2002');
    await page.close();
  });

  test('the filter in a header offers values, says when it is on, and gives the focus back', async () => {
    const page = await open();
    await button(page, w.filter).click();
    await page.getByRole('checkbox', { name: w.done }).check();
    await rows(page, 'A-1101 A-1102 A-1103 B-2001 B-2002');
    await button(page, w.apply).click();
    await rows(page, 'B-2001 B-2002');
    expect(await button(page, w.filterOn).evaluate(element => element === document.activeElement)).toBe(true);
    await button(page, w.filterOn).click();
    await page.getByRole('dialog').getByRole('button', { name: w.clear, exact: true }).click();
    await rows(page, 'A-1101 A-1102 A-1103 B-2001 B-2002');
    await page.close();
  });

  test('a number between two others, with the ends in the right order', async () => {
    const page = await open();
    await button(page, w.filterTotal).click();
    await page.getByLabel(w.condition, { exact: true }).selectOption({ label: w.between });
    await page.getByRole('dialog').getByLabel(w.from, { exact: true }).fill('500');
    await page.getByRole('dialog').getByLabel(w.to, { exact: true }).fill('100');
    await button(page, w.apply).click();
    await page.getByText(w.endFirst).waitFor();
    await page.getByRole('dialog').getByLabel(w.to, { exact: true }).fill('1,250.50');
    await button(page, w.apply).click();
    await rows(page, 'A-1101');
    await page.close();
  });

  test('a view is saved with a name of its own, changed, undone, renamed and deleted', async () => {
    const page = await open();
    await query(page).fill('b-');
    await query(page).press('Enter');
    await choose(page, w.viewsChanged, w.saveNew);
    await button(page, w.save).click();
    await page.getByText(w.needName).waitFor();
    await page.getByLabel(w.name).fill(`  ${w.cash.toUpperCase()} `);
    await button(page, w.save).click();
    await page.getByText(w.same).waitFor();
    await page.getByLabel(w.name).fill('fail');
    await button(page, w.save).click();
    await page.getByText(w.failed).waitFor();
    await page.getByLabel(w.name).fill(w.mine);
    await button(page, w.save).click();
    await button(page, w.prefix + w.mine).waitFor();
    await query(page).fill('a-');
    await query(page).press('Enter');
    await choose(page, w.prefix + w.mine + w.changed, w.undo);
    await rows(page, 'B-2001 B-2002');
    await choose(page, w.prefix + w.mine, w.first);
    await button(page, w.prefix + w.mine).click();
    expect(await page.getByRole('menuitem', { name: w.isFirst }).getAttribute('aria-disabled')).toBe('true');
    await page.keyboard.press('Escape');
    await choose(page, w.prefix + w.mine, w.rename);
    await page.getByLabel(w.name).fill('V2');
    await button(page, w.save).click();
    await choose(page, `${w.prefix}V2`, w.removeView);
    await button(page, w.removeView).click();
    await button(page, w.views).or(button(page, w.viewsChanged)).waitFor();
    await page.close();
  });

  test('a view that is only read cannot be renamed or deleted', async () => {
    const page = await open();
    await choose(page, w.views, w.team);
    await groups(page, 'status');
    await button(page, w.prefix + w.team).click();
    expect(await page.getByRole('menuitem', { name: w.removeView }).count()).toBe(0);
    expect(await page.getByRole('menuitem', { name: w.rename }).count()).toBe(0);
    await page.close();
  });

  test('groups are added, put in order and removed from menus, at most three', async () => {
    const page = await open();
    await choose(page, w.add, w.status);
    await choose(page, w.add, w.payment);
    await choose(page, w.add, w.total);
    await groups(page, 'status payment total');
    await page.getByText(w.full).waitFor();
    await choose(page, w.total, w.earlier);
    await groups(page, 'status total payment');
    expect(await page.evaluate(() => document.activeElement!.closest<HTMLElement>('[data-group]')?.dataset['group'])).toBe('total');
    await choose(page, w.status, w.ungroup);
    await groups(page, 'total payment');
    expect(await button(page, w.add).evaluate(element => element === document.activeElement)).toBe(true);
    await page.close();
  });

  test('a column is dragged from its header', async () => {
    const page = await open();
    await page.locator('[data-column="date"]').dragTo(page.locator('.lz-grouping'), { sourcePosition: { x: 5, y: 5 } });
    await groups(page, 'date');
    await page.close();
  });
});
