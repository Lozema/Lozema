import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { LANGUAGES, open, sql } from './app.ts';
import { check } from './check.ts';

/* LZ-ADM-14 in the application: arrange the dashboard with the keyboard and by dragging, and find it again on the next visit. */
const words = {
  ar: { arrange: 'ترتيب اللوحة', stop: 'إنهاء الترتيب', add: 'إضافة جزء', activity: 'أحدث التغييرات', status: 'الطلبات حسب الحالة', later: 'نقل للخلف', remove: 'إزالة', width: /^العرض/, full: 'عرض الصفحة كله', half: 'نصف الصفحة', standard: 'الترتيب الأصلي' },
  en: { arrange: 'Arrange', stop: 'Stop arranging', add: 'Add a part', activity: 'Latest changes', status: 'Orders by status', later: 'Move back', remove: 'Remove', width: /^Width/, full: 'Full width', half: 'Half of the page', standard: 'Standard arrangement' },
} as const;

let browser: Browser;
beforeAll(async () => { browser = await chromium.launch({ args: ['--font-render-hinting=none'] }); });
afterAll(async () => { await browser?.close(); });

const shown = (page: Page) => page.locator('[data-part]').evaluateAll(parts => parts.map(part => `${(part as HTMLElement).dataset['part']}:${(part as HTMLElement).dataset['size']}`).join(' '));
/* Empty for a person without a row, which means the standard dashboard. */
const stored = (person: string) => sql<string>(`SELECT to_json(coalesce(string_agg((part->>'Key') || ':' || (part->>'Size'), ' '), '')) FROM "DashboardBoards" b JOIN "Users" u USING ("UserId"), json_array_elements(b."Parts"::json) part WHERE u."Username" = '${person}'`);
const STANDARD = 'sales:2 orders:1 average:1 chart:4 latest:4 categories:2 restock:2';

test('the products to order again show what can still be sold, the fewest first', async () => {
  const least = sql<string[]>(`SELECT json_agg("Code" || ' ' || available ORDER BY available, "ProductId") FROM (
    SELECT "ProductId", "Code", sum("OnHand" - "Reserved") AS available, "LowStockLimit" FROM "Products" JOIN "WarehouseStock" USING ("ProductId") WHERE "Status" = 'active' GROUP BY 1
    HAVING sum("OnHand" - "Reserved") = 0 OR sum("OnHand" - "Reserved") < "LowStockLimit" ORDER BY 3, 1 LIMIT 5) t`);
  const page = await open(browser, 'app-en', '/dashboard');
  const rows = page.locator('[data-part=restock] li');
  await rows.first().waitFor();
  expect(await rows.evaluateAll(all => all.map(row => [...row.querySelectorAll('.lz-num')].map(number => number.textContent).join(' ')))).toEqual(least);
  await page.context().close();
});

describe.each(LANGUAGES)('%s', lang => {
  const w = words[lang];
  const person = `app-${lang}` as const;

  test('a person arranges the dashboard and finds it again', async () => {
    /* So high that nothing has to scroll while a part is dragged. */
    const page = await open(browser, person, '/dashboard', { viewport: { width: 1280, height: 2400 } });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const part = (key: string) => page.locator(`[data-part=${key}]`);
    await page.getByRole('button', { name: w.arrange }).click();
    await page.getByRole('button', { name: w.stop }).waitFor();
    expect(await shown(page)).toBe(STANDARD);

    /* Only with the keyboard: the focus stays on the button of the part that moved. */
    const later = part('sales').getByRole('button', { name: w.later });
    await later.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => shown(page)).toBe('orders:1 sales:2 average:1 chart:4 latest:4 categories:2 restock:2');
    expect(await later.evaluate(button => button === document.activeElement)).toBe(true);
    await page.keyboard.press('Enter');

    await part('chart').getByRole('button', { name: w.remove }).click();
    await part('latest').getByRole('button', { name: w.width }).click();
    await page.getByRole('menuitemradio', { name: w.half }).click();
    for (const name of [w.status, w.activity]) {
      await page.getByRole('button', { name: w.add }).click();
      await page.getByRole('menuitem', { name }).click();
    }
    await part('activity').locator('.lz-feed > li').first().waitFor();
    /* By dragging: the last one to the place of the first. */
    await part('activity').dragTo(part('orders'), { sourcePosition: { x: 5, y: 5 }, targetPosition: { x: 5, y: 5 } });
    const arranged = 'activity:2 orders:1 average:1 sales:2 latest:2 categories:2 restock:2 status:2';
    await expect.poll(() => shown(page)).toBe(arranged);
    await expect.poll(() => stored(person)).toBe(arranged);
    await check(page, errors);
    await page.getByRole('button', { name: w.stop }).click();
    await page.context().close();

    const next = await open(browser, person, '/dashboard');
    expect(await shown(next)).toBe(arranged);
    /* The ring says how many orders there are, and the feed shows the newest entry of the audit log. */
    const orders = sql<number>('SELECT count(*) FROM "Orders"');
    await expect.poll(async () => (await next.locator('[data-part=status] .lz-ring bdi').innerText()).replaceAll(/\D/g, '')).toBe(String(orders));
    await expect.poll(() => next.locator('[data-part=activity] .lz-feed > li').count()).toBe(sql<number>('SELECT least(count(*), 5) FROM "AuditEntries"'));
    await check(next, []);
    await next.setViewportSize({ width: 1280, height: 800 });
    await next.getByRole('button', { name: w.arrange }).click();
    await next.getByRole('button', { name: w.standard }).click();
    await expect.poll(() => shown(next)).toBe(STANDARD);
    await expect.poll(() => stored(person)).toBe('');
    await next.context().close();
  });
});
