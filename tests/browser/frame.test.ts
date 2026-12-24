import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { parts as all } from '../../docs/library/site/catalog.mjs';
import { allThemes, checkAccess, isSideways, languages, openStage, type Values } from '../lib/stage';

/* DS-09. The frame of an application and its parts as examples of the library. How the frame itself works is tested in shell.test.ts. */
let stage: Awaited<ReturnType<typeof openStage>>;
beforeAll(async () => { stage = await openStage(); });
afterAll(() => stage?.close());

const parts = all.filter(part => part.group.folder === 'shell');
/** Every value of every control, one after the other. */
const casesOf = (part: (typeof parts)[number]): Values[] => (part.controls ?? []).flatMap(({ name, kind, values = [] }) =>
  (kind === 'boolean' ? [true, false] : kind === 'number' ? [0, 120] : values).map((value): Values => ({ [name]: value })));

test('the navigation of the inventory, the notices, field add-ons and the form from C# have a page', () => {
  expect(parts.flatMap(part => part.covers ?? []).toSorted()).toEqual(['LZ-FRM-03', 'LZ-INP-11', 'LZ-NAV-01', 'LZ-NAV-02', 'LZ-NAV-03', 'LZ-NAV-04', 'LZ-NAV-05', 'LZ-NAV-06', 'LZ-NAV-09', 'LZ-NAV-11', 'LZ-NAV-12', 'LZ-NAV-13', 'LZ-NAV-16', 'LZ-OVL-10']);
});

describe.concurrent.each(languages)('%s', language => {
  const t = (ar: string, en: string) => (language === 'ar' ? ar : en);

  describe.concurrent.each(parts.map(part => [part.name, part] as const))('%s', (name, part) => {
    test('has no accessibility fault in any theme or state, on a wide screen and on a phone', async ({ expect: within }) => {
      const { page, faults } = await stage.open(name, language);
      const found: string[] = [];
      for (const width of [1300, 390]) {
        await page.setViewportSize({ width, height: 900 });
        for (const theme of allThemes) {
          await stage.change(page, name, language, theme);
          found.push(...(await checkAccess(page, Boolean(part.frame))).map(one => `${theme} at ${width}: ${one}`));
        }
        for (const values of casesOf(part)) {
          await stage.change(page, name, language, 'haly', values);
          found.push(...(await checkAccess(page, Boolean(part.frame))).map(one => `${JSON.stringify(values)} at ${width}: ${one}`));
        }
      }
      await page.close();
      within([...new Set(found)]).toEqual([]);
      within(faults).toEqual([]);
    }, 180_000);

    test('fits from 320 to 1920 pixels', async ({ expect: within }) => {
      const { page } = await stage.open(name, language);
      const wrong: number[] = [];
      for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        if (await isSideways(page)) wrong.push(width);
      }
      await page.close();
      within(wrong).toEqual([]);
    }, 60_000);
  });

  test('the menu closes to icons on a wide screen and is a drawer on a phone, which gives the focus back', async ({ expect: within }) => {
    const { page } = await stage.open('AppShell', language);
    const width = () => page.locator('.lz-side').evaluate(one => one.getBoundingClientRect().width);
    const before = await width();
    await page.locator('.lz-top [data-lz-toggle-side]').click();
    await within.poll(width).toBeLessThan(before / 2);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.locator('.lz-top [data-lz-toggle-side]').click();
    await page.locator('dialog.lz-drawer').waitFor();
    within(await page.evaluate(() => document.activeElement?.getAttribute('aria-current'))).toBe('page');
    await page.keyboard.press('Escape');
    await page.locator('dialog.lz-drawer').waitFor({ state: 'detached' });
    within(await page.evaluate(() => document.activeElement?.hasAttribute('data-lz-toggle-side'))).toBe(true);
    await page.close();
  });

  test('the first press of Tab shows the skip link, which leads to the content', async ({ expect: within }) => {
    const { page } = await stage.open('SkipLink', language);
    await page.keyboard.press('Tab');
    within(await page.evaluate(() => document.activeElement?.className)).toBe('lz-skip');
    await page.keyboard.press('Enter');
    within(await page.evaluate(() => document.activeElement?.id)).toBe('main');
    await page.close();
  });

  test('pages without permission are not in the menu', async ({ expect: within }) => {
    const { page } = await stage.open('Sidebar', language, { values: { limited: true } });
    within(await page.locator('.lz-nav a[href="#users"]').count()).toBe(0);
    within(await page.locator('.lz-nav h2').allInnerTexts()).toEqual([t('المبيعات', 'Sales')]);
    await page.close();
  });

  test('language and theme can be chosen, and the choice of this site is not touched', async ({ expect: within }) => {
    const { page } = await stage.open('ThemeSwitch', language);
    await page.locator('#frame-looks [data-lz-choose-theme="azure-dark"]').click();
    const html = page.locator('html');
    within(await html.getAttribute('data-lz-theme')).toBe('azure-dark');
    within(await page.locator('#frame-looks [aria-pressed="true"]').getAttribute('data-lz-choose-theme')).toBe('azure-dark');
    within(await page.evaluate(() => document.cookie)).not.toContain('azure-dark');
    const other = language === 'ar' ? 'en' : 'ar';
    await stage.change(page, 'LanguageSwitch', language, 'haly');
    await page.locator('[popovertarget="frame-languages"]').click();
    await page.locator(`#frame-languages [lang="${other}"]`).click();
    await within.poll(() => html.getAttribute('dir')).toBe(other === 'ar' ? 'rtl' : 'ltr');
    await page.close();
  });

  test('a notice that is opened counts as read, and all of them at once', async ({ expect: within }) => {
    const { page } = await stage.open('NotificationCenter', language);
    const count = () => page.locator('.lz-count').innerText();
    within(await count()).toBe('3');
    await page.locator('[data-lz-notice="order"]').click();
    await within.poll(count).toBe('2');
    if (!(await page.locator('#frame-notices').isVisible())) await page.locator('[popovertarget="frame-notices"]').click();
    await page.locator('[data-lz-read-all]').click();
    await within.poll(() => page.locator('.lz-count').isVisible()).toBe(false);
    await page.close();
  });

  test('vertical tabs move with the up and down keys and leave out a section that is off', async ({ expect: within }) => {
    const { page } = await stage.open('VerticalTabs', language);
    const chosen = () => page.locator('[role="tab"][aria-selected="true"]').innerText();
    await page.getByRole('tab').first().focus();
    await page.keyboard.press('ArrowDown');
    await within.poll(chosen).toContain(t('المرتجعات', 'Returns'));
    await page.keyboard.press('End');
    await within.poll(chosen).toContain(t('البريد', 'Mail'));
    await page.close();
  });

  test('the button inside a field empties it and then goes', async ({ expect: within }) => {
    const { page } = await stage.open('FieldAddons', language);
    const clear = page.getByRole('button', { name: t('مسح البحث', 'Clear search') });
    await clear.click();
    within(await page.getByLabel(t('البحث', 'Search'), { exact: true }).inputValue()).toBe('');
    within(await clear.count()).toBe(0);
    await page.close();
  });

  test('the form from C# hides a field by its condition and names what is missing', async ({ expect: within }) => {
    const { page } = await stage.open('PropertyForm', language);
    const lowest = page.locator('.field.Lowest');
    within(await lowest.isVisible()).toBe(true);
    await page.locator('.field.Tracked input').uncheck();
    await within.poll(() => lowest.isVisible()).toBe(false);
    await page.locator('.field.Name input').fill('');
    await page.getByRole('button', { name: t('حفظ', 'Save'), exact: true }).click();
    await page.getByText(t('اكتب قيمة في هذا الحقل', 'Fill in this field')).first().waitFor();
    await page.close();
  });
});
