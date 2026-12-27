import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { openExample } from '../lib/example.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { checkAccess } from '../lib/stage';

/* CX-13: pictures, alignment and a choice of tools in formatted text. */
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
  ar: { name: 'وصف المنتج', picture: 'صورة', panel: 'الصورة', alt: 'وصف الصورة', needed: 'اكتب ما في الصورة، أو حدد أنها زينة.', decoration: 'زينة لا معنى لها، فلا وصف', size: 'الحجم', small: 'صغيرة', place: 'الموضع', start: 'بداية السطر', insert: 'إدراج الصورة', cancel: 'إلغاء', again: 'إعادة المحاولة', remove: 'حذف الصورة', broken: 'الملف ليس صورة سليمة.', failed: 'تعذر الرفع. حاول مرة أخرى.', save: 'حفظ', another: 'سجل آخر', saved: 'الوصف المحفوظ', note: 'ملاحظة', tools: ['تراجع', 'عريض', 'رابط'], align: 'المحاذاة', center: 'في الوسط', lineStart: 'مع بداية السطر', undo: 'تراجع', second: 'الصورة 2 من 2', before: 'قبل الصورة', after: 'بعد الصورة' },
  en: { name: 'Description of the product', picture: 'Picture', panel: 'Picture', alt: 'Description of the picture', needed: 'Write what is in the picture, or mark it as decoration.', decoration: 'Decoration without a meaning, so no description', size: 'Size', small: 'Small', place: 'Place', start: 'Start of the line', insert: 'Insert the picture', cancel: 'Cancel', again: 'Try again', remove: 'Delete the picture', broken: 'The file is not a good picture.', failed: 'The upload failed. Try again.', save: 'Save', another: 'Another record', saved: 'The saved description', note: 'Note', tools: ['Undo', 'Bold', 'Link'], align: 'Alignment', center: 'Centered', lineStart: 'At the start of the line', undo: 'Undo', second: 'Picture 2 of 2', before: 'Before the picture', after: 'After the picture' },
} as const;
const FRONT = '/docs/library/dist/pictures/chair-front.svg';
const png = (name: string, size = 20) => ({ name, mimeType: 'image/png', buffer: Buffer.alloc(size, 1) });

describe.concurrent.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];
  const open = async () => {
    const page = await openExample(browser, server, 'rich-text-pictures', lang);
    await page.getByRole('toolbar').first().waitFor();
    return page;
  };
  const text = (page: Page) => page.getByRole('textbox', { name: w.name });
  const now = async (page: Page) => (await page.locator('[data-text]').getAttribute('data-text'))!;
  const until = (page: Page, part: string) => page.waitForFunction(wanted => document.querySelector<HTMLElement>('[data-text]')!.dataset['text']!.includes(wanted), part);
  const panel = (page: Page) => page.getByRole('group', { name: w.panel });
  const alt = (page: Page) => panel(page).getByLabel(w.alt);
  const press = (page: Page, name: string) => panel(page).getByRole('button', { name }).click().catch(async (error: Error) => {
    /* Whether the panel is gone, says something else, or the page does not answer at all. */
    const said = await Promise.race([page.locator('main').innerText(), page.waitForTimeout(5000).then(() => 'no answer')]);
    throw new Error(`${error.message}\nThe page says: ${said}`);
  });
  const file = (page: Page) => page.locator('input[type=file]');
  /** Puts the cursor to the end of the first paragraph. */
  const toFirst = async (page: Page) => {
    await text(page).locator('p').first().click();
    await page.keyboard.press('End');
    /* Safari tells the editor a moment later that the cursor left the picture. A key pressed before that starts from the picture. */
    await panel(page).waitFor({ state: 'hidden' });
  };
  /** As the browser does it with files or with the text of another program. */
  const give = (page: Page, kind: 'paste' | 'drop', files: string[], html = '') => text(page).evaluate((element, all) => {
    const data = new DataTransfer();
    for (const name of all.files) data.items.add(new File(['picture'], name, { type: name.endsWith('.png') ? 'image/png' : 'application/pdf' }));
    if (all.html) data.setData('text/html', all.html);
    const last = element.querySelector('p:last-of-type')!.getBoundingClientRect();
    const event = all.kind === 'paste' ? new ClipboardEvent('paste', { bubbles: true, cancelable: true }) : new MouseEvent('drop', { bubbles: true, cancelable: true, clientX: (last.left + last.right) / 2, clientY: last.bottom - 2 });
    /* Firefox leaves the data out of an event that is made here. */
    element.dispatchEvent(Object.defineProperty(event, all.kind === 'paste' ? 'clipboardData' : 'dataTransfer', { value: data }));
  }, { kind, files, html });

  test('a picture gets into the text only with a description or as decoration', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    await page.getByRole('toolbar').getByRole('button', { name: w.picture, exact: true }).waitFor();
    await file(page).setInputFiles([png('front.png'), png('side.png')]);
    /* The next thing to do has the focus, and the page can hold its save button. */
    await expect.poll(() => alt(page).evaluate(element => element === document.activeElement)).toBe(true);
    expect(await page.getByRole('button', { name: w.save, exact: true }).isDisabled()).toBe(true);
    await press(page, w.insert);
    await panel(page).getByText(w.needed).waitFor();
    expect(await now(page)).not.toContain('<img');
    expect(await checkAccess(page, false)).toEqual([]);
    await alt(page).fill('Front');
    await panel(page).getByLabel(w.size).selectOption({ label: w.small });
    await panel(page).getByLabel(w.place).selectOption({ label: w.start });
    await press(page, w.insert);
    await until(page, `<p dir="auto">${w.before}</p><img src="${FRONT}" alt="Front" data-size="small" data-place="start"><p`);
    /* The second one is asked about by itself. */
    await panel(page).getByText(w.second).waitFor();
    expect(await alt(page).inputValue()).toBe('');
    await panel(page).getByLabel(w.decoration).check();
    expect(await alt(page).isDisabled()).toBe(true);
    await press(page, w.insert);
    await until(page, 'chair-side.svg" alt=""');
    await panel(page).waitFor({ state: 'detached' });
    await expect.poll(() => text(page).evaluate(element => element === document.activeElement)).toBe(true);
    expect((await now(page)).match(/<p/g)).toHaveLength(2);
    expect(await page.getByRole('button', { name: w.save, exact: true }).isDisabled()).toBe(false);
    /* The start of the line is where the page begins to read, and a small picture is small. */
    const box = await page.getByRole('document', { name: w.saved }).locator('img').first().evaluate(image => {
      const [own, around] = [image.getBoundingClientRect(), image.parentElement!.getBoundingClientRect()];
      return { width: own.width, start: own.left - around.left, end: around.right - own.right };
    });
    expect(box.width).toBeLessThanOrEqual(192);
    expect(lang === 'ar' ? box.end : box.start).toBeLessThan(14);
    await page.close();
  });

  test('a pasted and a dropped picture go the same way, and the text of a word processor stays text', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    await give(page, 'paste', ['front.png'], '<img src="https://example.com/x.png">');
    await alt(page).fill('Pasted');
    await press(page, w.insert);
    await until(page, `${w.before}</p><img src="${FRONT}" alt="Pasted"`);
    await give(page, 'drop', ['front.png']);
    await alt(page).fill('Dropped');
    await press(page, w.insert);
    await until(page, 'alt="Dropped"');
    /* Where it was dropped: in or after the last paragraph. */
    expect((await now(page)).indexOf('alt="Dropped"')).toBeGreaterThan((await now(page)).indexOf('alt="Pasted"') + 60);
    expect(await now(page)).not.toMatch(/data:|blob:|example\.com/);
    await give(page, 'paste', ['front.png'], '<p>Cells</p>');
    await until(page, 'Cells');
    expect(await panel(page).count()).toBe(0);
    await page.close();
  });

  test('while a picture is sent people write on, and it still lands where it was meant to', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    await file(page).setInputFiles(png('front.png'));
    await alt(page).fill('Front');
    await text(page).locator('p').first().click();
    /* The editor and the browser tell each other where the cursor is a moment later. */
    await page.waitForTimeout(400);
    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    await page.keyboard.type('12345 ');
    await press(page, w.insert);
    await until(page, `12345 ${w.before}</p><img src="${FRONT}"`);
    expect(await now(page)).toContain(`<p dir="auto">${w.after}</p>`);
    await page.close();
  });

  test('what is written while the page still gives the text before it back is not lost, nor is a picture on its way', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    await file(page).setInputFiles(png('front.png'));
    await alt(page).fill('Front');
    await text(page).locator('p').first().click();
    await page.waitForTimeout(400);
    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    /* Faster than anyone writes, so that letters come between the drawing of the page and what follows it. */
    await page.evaluate(async () => {
      for (let at = 0; at < 200; at++) {
        document.execCommand('insertText', false, '7');
        await new Promise<void>(go => {
          const { port1, port2 } = new MessageChannel();
          port1.addEventListener('message', () => go(), { once: true });
          port1.start();
          port2.postMessage(0);
        });
      }
    });
    await until(page, '7'.repeat(200));
    expect(await text(page).innerText()).toContain('7'.repeat(200));
    await press(page, w.insert);
    await until(page, `<img src="${FRONT}"`);
    /* Another record still takes the place of what was written. */
    await page.getByRole('button', { name: w.another }).click();
    await page.waitForFunction(() => !document.querySelector('.lz-rich-text')!.textContent.includes('7'));
    await page.close();
  });

  test('a failed picture is sent again or left out, and a wrong file is not sent', async ({ expect }) => {
    const page = await open();
    await file(page).setInputFiles(png('fail.png'));
    await panel(page).getByText(w.broken).waitFor();
    await alt(page).fill('Kept');
    await press(page, w.again);
    await panel(page).getByRole('button', { name: w.insert }).waitFor();
    /* What was written stays. */
    expect(await alt(page).inputValue()).toBe('Kept');
    await press(page, w.insert);
    await until(page, 'alt="Kept"');
    for (const [wrong, reason] of [[png('large.png', 2000), null], [{ ...png('list.pdf'), mimeType: 'application/pdf' }, null], [png('elsewhere.png'), w.failed]] as const) {
      await file(page).setInputFiles(wrong);
      await panel(page).locator('.lz-field-error', { hasText: reason ?? wrong.name }).waitFor();
      expect(await panel(page).getByRole('button', { name: w.insert }).count()).toBe(0);
      await press(page, w.cancel);
      await panel(page).waitFor({ state: 'detached' });
    }
    expect((await now(page)).match(/<img/g)).toHaveLength(1);
    /* A picture of the record before does not get into the next one. */
    await file(page).setInputFiles(png('slow.png'));
    await panel(page).waitFor();
    await page.getByRole('button', { name: w.another }).click();
    await panel(page).waitFor({ state: 'detached' });
    expect(await page.locator('[data-waiting]').getAttribute('data-waiting')).toBe('0');
    await page.close();
  });

  test('a picture in the text is reached with the arrow keys, changed, undone and deleted', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    await file(page).setInputFiles(png('front.png'));
    await alt(page).fill('Front');
    await press(page, w.insert);
    await until(page, 'alt="Front"');
    await toFirst(page);
    /* From a line further up the arrow goes to the next line first. It may never pass the picture: then no further press finds it. */
    for (let at = 0; at < 3 && !(await panel(page).isVisible()); at++) {
      await page.keyboard.press('ArrowDown');
      await panel(page).waitFor({ timeout: 2000 }).catch(() => {});
    }
    expect(await panel(page).isVisible()).toBe(true);
    await panel(page).getByLabel(w.size).selectOption({ label: w.small });
    await until(page, 'data-size="small"');
    /* An emptied description is not saved: it would turn the picture into decoration without anybody saying so. */
    await alt(page).fill('');
    await panel(page).getByText(w.needed).waitFor();
    expect(await now(page)).toContain('alt="Front"');
    await alt(page).fill('Chair');
    await until(page, 'alt="Chair"');
    expect(await panel(page).getByText(w.needed).count()).toBe(0);
    await panel(page).getByLabel(w.decoration).check();
    await until(page, 'alt=""');
    await panel(page).getByLabel(w.decoration).uncheck();
    await alt(page).fill('Chair 2');
    await until(page, 'alt="Chair 2"');
    await press(page, w.remove);
    await page.waitForFunction(() => !document.querySelector<HTMLElement>('[data-text]')!.dataset['text']!.includes('<img'));
    await page.getByRole('toolbar').first().getByRole('button', { name: w.undo }).click();
    await until(page, 'alt="Chair 2"');
    await page.close();
  });

  test('the page chooses the tools, and an editor without pictures keeps those of the text', async ({ expect }) => {
    const page = await open();
    const few = page.getByRole('toolbar').last();
    expect(await few.getByRole('button').evaluateAll(all => all.map(one => one.getAttribute('aria-label') ?? one.textContent))).toEqual(w.tools);
    await toFirst(page);
    await file(page).setInputFiles(png('front.png'));
    await alt(page).fill('Front');
    await press(page, w.insert);
    await until(page, 'alt="Front"');
    const note = page.getByRole('textbox', { name: w.note });
    await note.locator('img').waitFor();
    await note.locator('p').last().click();
    await page.keyboard.press('End');
    await page.keyboard.type(' 99');
    await until(page, ' 99</p>');
    expect(await now(page)).toContain(`<img src="${FRONT}" alt="Front" data-size="medium" data-place="center">`);
    await page.close();
  });

  test('a paragraph is centered and goes back, in either direction', async ({ expect }) => {
    const page = await open();
    await toFirst(page);
    const align = async (item: string) => {
      await page.getByRole('toolbar').first().getByRole('button', { name: w.align }).click();
      await page.getByRole('menuitemradio', { name: item }).click();
    };
    await align(w.center);
    await until(page, `<p dir="auto" data-align="center">${w.before}</p>`);
    expect(await text(page).locator('p').first().evaluate(element => getComputedStyle(element).textAlign)).toBe('center');
    await page.getByRole('toolbar').first().getByRole('button', { name: w.align }).click();
    expect(await page.getByRole('menuitemradio', { name: w.center }).getAttribute('aria-checked')).toBe('true');
    await page.getByRole('menuitemradio', { name: w.lineStart }).click();
    await until(page, `<p dir="auto">${w.before}</p>`);
    await page.close();
  });

  test('the panel fits a phone', async ({ expect }) => {
    const page = await open();
    await page.setViewportSize({ width: 320, height: 700 });
    await file(page).setInputFiles(png('front.png'));
    await panel(page).waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.close();
  });
});
