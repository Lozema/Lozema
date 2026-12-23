import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* IM-02.6. The component only. The finding F-002 stays open until the same is shown on audit records that the application saved (AD-05.2). */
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

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  test('132 pairs and 24 empty ones: old first, arrow to the new one, and every value as if it stood alone', async () => {
    const page = await openExample(browser, server, 'change-pairs', lang, { viewport: { width: 1200, height: 900 } });
    const result = await page.evaluate(rtl => {
      const box = (e: Element) => e.getBoundingClientRect();
      /* Where each letter stands, measured from the first edge of its value. */
      const letters = (bdi: Element) => {
        const text = bdi.firstChild!;
        const { left } = box(bdi);
        return [...text.textContent!].map((_, i) => {
          const range = document.createRange();
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          return Math.round((range.getBoundingClientRect().left - left) * 2) / 2;
        }).join(' ');
      };
      const alone = new Map([...document.querySelectorAll<HTMLElement>('.lib-alone > li')].map(li => [li.dataset['value']!, letters(li.firstElementChild!)]));
      const isBefore = (a: Element, b: Element) => (rtl ? box(a).left >= box(b).right - 1 : box(a).right <= box(b).left + 1);
      const problems: string[] = [];
      const pairs = [...document.querySelectorAll<HTMLElement>('.lib-pairs > li')];
      for (const li of pairs) {
        const { before = '', after = '' } = li.dataset;
        const parts = [...li.querySelectorAll('.lz-change > :not(.lz-sr)')];
        const [first, arrow, second] = parts as [Element, Element, Element];
        const say = (what: string) => problems.push(`${before} > ${after}: ${what}`);
        if (parts.length !== 3) say('parts missing');
        if (!isBefore(first, arrow) || !isBefore(arrow, second)) say('wrong order');
        if (getComputedStyle(arrow).transform !== (rtl ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none')) say('arrow points to the old value');
        if (first.tagName !== (before ? 'DEL' : 'SPAN') || second.tagName !== (after ? 'INS' : 'SPAN')) say('old and new are mixed up');
        if (before && (first.textContent !== before || letters(first.firstElementChild!) !== alone.get(before))) say('the old value is changed by its place');
        if (after && (second.textContent !== after || letters(second.firstElementChild!) !== alone.get(after))) say('the new value is changed by its place');
        if (!before && !first.textContent) say('empty is not said');
        if (!after && !second.textContent) say('removed is not said');
      }
      return { count: pairs.length, problems };
    }, lang === 'ar');
    expect(result).toEqual({ count: 156, problems: [] });
    await page.close();
  });

  test('it is read as From and to, and added and removed are said in words', async () => {
    const page = await openExample(browser, server, 'change', lang);
    const read = await page.$$eval('tr .lz-change', all => all.map(e => e.textContent!.replace(/[\u200E\u200F]/g, '').replace(/\s+/g, ' ').trim()));
    const expected =
      lang === 'ar'
        ? ['من مسودة إلى متاح', 'من 1,120 إلى 1,090.5', 'من 250 إلى -1,250', 'من 22/12/2026 10:30 إلى 24/12/2026 09:00', 'من Mesh Chair (2026) إلى كرسي شبكي (2026)', 'من FU-1007 إلى FU-1007/B', 'من فارغ إلى كرسي مكتب بظهر شبكي', 'من شركة النور إلى محذوف', 'من لا إلى نعم', 'كرسي مكتب']
        : ['From Draft to On sale', 'From 1,120 to 1,090.5', 'From 250 to -1,250', 'From 22/12/2026 10:30 to 24/12/2026 09:00', 'From Mesh Chair (2026) to كرسي شبكي (2026)', 'From FU-1007 to FU-1007/B', 'From Empty to Office chair with a mesh back', 'From Al Noor Trading to Removed', 'From No to Yes', 'Office chair'];
    expect(read).toEqual(expected);
    await page.close();
  });

  test('a long value is cut on one line, or shown in full', async () => {
    const page = await openExample(browser, server, 'change', lang, { viewport: { width: 390, height: 844 } });
    const [cut, full] = await page.$$eval('p .lz-change', all => all.map(e => ({ height: e.getBoundingClientRect().height, cut: e.querySelector('del')!.scrollWidth > e.querySelector('del')!.clientWidth, inside: e.getBoundingClientRect().width <= e.parentElement!.clientWidth, seen: e.querySelector('ins')!.getBoundingClientRect().width > 20 })));
    expect(cut).toMatchObject({ cut: true, inside: true, seen: true });
    expect(cut!.height).toBeLessThan(40);
    expect(full).toMatchObject({ cut: false, inside: true, seen: true });
    await page.close();
  });
});
