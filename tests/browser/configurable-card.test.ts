import path from 'node:path';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-55: a card from JSON. What it reads is tested in cards.test.ts, and what modules do with it in tests/app/modules.test.ts. */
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

(engine === 'firefox' ? describe : describe.concurrent).each(['ar', 'en'] as const)('%s', lang => {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const open = async (scene = '', width = 1100) => {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/ConfigurableCard.html#language=${lang}${scene && `&scene=${scene}`}`);
    return page;
  };

  test('a figure and a list stand beside each other, and both lead somewhere', async ({ expect }) => {
    const page = await open();
    await page.locator('.lz-kpi').waitFor();
    expect(await page.locator('.lz-kpi').textContent()).toContain('18,450.00');
    const list = page.getByRole('region', { name: t('طلبات متأخرة', 'Late orders') });
    expect(await list.getByRole('link', { name: '1042' }).getAttribute('href')).toBe('#order-1042');
    expect(await list.getByRole('heading', { level: 3 }).count()).toBe(1);
    const [figure, second] = await Promise.all([page.locator('.lz-kpi').boundingBox(), list.boundingBox()]);
    expect(Math.abs(figure!.y - second!.y)).toBeLessThan(2);
    await page.close();
  });

  test('a table, a chart, a calendar and a timeline come when a card needs them', async ({ expect }) => {
    const table = await open('table');
    await table.getByRole('row').nth(2).waitFor();
    expect(await table.getByRole('row').nth(2).textContent()).toMatch(/95\.50.*–/);
    expect(await table.getByRole('link').first().getAttribute('href')).toBe('#chair');
    await table.close();
    const chart = await open('chart');
    await chart.getByRole('img', { name: t('أكثرها يوم الثلاثاء', 'Most of them on Tuesday') }).waitFor();
    await chart.close();
    const calendar = await open('calendar');
    await calendar.getByText(t('توصيل الطلب 1042', 'Deliver order 1042')).waitFor();
    await calendar.locator('.lz-day', { has: calendar.getByText('24', { exact: true }) }).click();
    await calendar.getByText(t('جرد المخزن', 'Stock count')).waitFor();
    await calendar.close();
    const timeline = await open('timeline');
    await timeline.getByText(t('شُحن الطلب 1042', 'Order 1042 was shipped')).waitFor();
    await timeline.close();
  });

  test('a fault is named in its own card, the next one stays, and a dangerous address is text', async ({ expect }) => {
    const page = await open('error');
    const wrong = page.getByRole('region', { name: t('طلبات متأخرة', 'Late orders') });
    await wrong.getByText('items[1].title').waitFor();
    const right = page.getByRole('region', { name: t('طلبات جديدة', 'New orders') });
    await right.getByText('1050').waitFor();
    expect(await right.getByRole('link').count()).toBe(0);
    await page.close();
  });

  test('it fits 320 pixels', async ({ expect }) => {
    for (const scene of ['', 'table', 'chart', 'calendar', 'timeline', 'error']) {
      // oxlint-disable-next-line no-await-in-loop -- one page after the other
      const page = await open(scene, 320);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await page.locator('.lz-card, .lz-kpi').first().waitFor();
      // oxlint-disable-next-line no-await-in-loop -- the same
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), scene).toBeLessThanOrEqual(0);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await page.close();
    }
  });
});
