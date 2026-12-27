import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { engine, launch } from '../lib/browser.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';

/* CX-60 to CX-65: what stands around a text that AI writes. How an answer is read is tested in answers.test.ts. */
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
  const open = async (name: string, scene = '', width = 900) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${server.url}/${lang}/stage/${name}.html#language=${lang}${scene && `&scene=${scene}`}`);
    return page;
  };

  /* The examples write a word every 60 ms. With the clock in the hand of the test, an answer is still being written when the test looks, however slow the machine is. */
  const hold = async (page: Page) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 60_000);
  };

  test('an answer starts, stops and starts again without losing the focus, and nothing calls a service', async ({ expect }) => {
    const page = await open('AiAnswer');
    const asked: string[] = [];
    page.on('request', request => { if (request.resourceType() !== 'font') asked.push(request.url()); });
    const answer = page.locator('.lz-ai-answer');
    await hold(page);
    await page.getByRole('button', { name: t('اكتب وصفًا', 'Write a description') }).press('Enter');
    const stop = page.getByRole('button', { name: t('إيقاف: اكتب وصفًا', 'Stop: Write a description') });
    await stop.waitFor();
    expect(await stop.evaluate(element => element === document.activeElement)).toBe(true);
    await page.clock.runFor(200);
    await page.locator('[data-state=writing]').waitFor();
    expect(await answer.getByRole('status').textContent()).toBe(t('وصف المنتج: بدأت الكتابة', 'Description of the product: Writing has started'));
    await stop.press('Enter');
    await page.locator('[data-state=stopped]').waitFor();
    const half = await answer.locator('.lz-ai-text').textContent();
    expect(half!.length).toBeGreaterThan(0);
    await page.getByRole('button', { name: t('اكتب مرة أخرى', 'Write again') }).click();
    await page.clock.resume();
    await page.locator('[data-state=done]').waitFor();
    expect(await answer.locator('.lz-num').textContent()).toBe(t('2 من 2', '2 of 2'));
    await answer.getByRole('button', { name: t('النسخة السابقة', 'Version before') }).click();
    expect(await answer.locator('.lz-ai-text').textContent()).toBe(half);
    expect(asked).toEqual([]);
    await page.close();
  });

  test('the focus stays when a menu becomes a stop button', async ({ expect }) => {
    const page = await open('AiWritingAssistant');
    await hold(page);
    await page.getByRole('button', { name: t('مساعد الكتابة', 'Writing assistant') }).press('Enter');
    await page.keyboard.press('Enter');
    const stop = page.getByRole('button', { name: t('إيقاف: مساعد الكتابة', 'Stop: Writing assistant') });
    await stop.waitFor();
    await expect.poll(() => stop.evaluate(element => element === document.activeElement)).toBe(true);
    await page.clock.resume();
    await page.locator('[data-state=done]').waitFor();
    await expect.poll(() => page.getByRole('button', { name: t('مساعد الكتابة', 'Writing assistant') }).evaluate(element => element === document.activeElement)).toBe(true);
    await page.close();
  });

  test('a suggestion takes the place of a text only when it is taken, and the text comes back', async ({ expect }) => {
    const page = await open('AiWritingAssistant');
    const field = page.getByRole('textbox');
    const own = await field.inputValue();
    const ask = async () => {
      await page.getByRole('button', { name: t('مساعد الكتابة', 'Writing assistant') }).click();
      await page.getByRole('menuitem', { name: t('اختصر النص', 'Make it shorter') }).click();
      await page.locator('[data-state=done]').waitFor();
    };
    await ask();
    expect(await field.inputValue()).toBe(own);
    const short = await page.locator('.lz-ai-text').textContent();
    await page.getByRole('button', { name: t('استبدال النص', 'Replace the text') }).click();
    expect(await field.inputValue()).toBe(short);
    await page.getByRole('button', { name: t('إرجاع نصي', 'Bring my text back') }).click();
    expect(await field.inputValue()).toBe(own);
    /* Only the marked part. */
    await field.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(0, 3));
    await ask();
    await page.getByRole('button', { name: t('استبدال الجزء المحدد', 'Replace the marked part') }).click();
    expect(await field.inputValue()).toBe(short! + own.slice(3));
    await page.close();
  });

  test('what a person typed meanwhile is never replaced', async ({ expect }) => {
    const page = await open('AiWritingAssistant');
    const field = page.getByRole('textbox');
    await page.getByRole('button', { name: t('مساعد الكتابة', 'Writing assistant') }).click();
    await page.getByRole('menuitem').first().click();
    await field.press('End');
    await field.pressSequentially(' 123');
    const typed = await field.inputValue();
    await page.locator('[data-state=done]').waitFor();
    await page.getByRole('button', { name: t('استبدال النص', 'Replace the text') }).click();
    await page.getByRole('alert').getByText(t('تغيّر النص أثناء الكتابة', 'The text has changed meanwhile')).waitFor();
    expect(await field.inputValue()).toBe(typed);
    await page.getByRole('button', { name: t('إضافة بعده', 'Add it after') }).click();
    expect((await field.inputValue()).startsWith(`${typed}\n\n`)).toBe(true);
    await page.close();
  });

  test('the editor takes a suggestion with its format, and leaves out what is not allowed', async ({ expect }) => {
    const page = await open('AiWritingAssistant', 'editor');
    const editor = page.locator('.lz-ai-writing > div > .lz-rich .lz-rich-text');
    await editor.waitFor();
    const ask = async () => {
      await page.getByRole('button', { name: t('مساعد الكتابة', 'Writing assistant') }).click();
      await page.getByRole('menuitem').first().click();
      await page.locator('[data-state=done]').waitFor();
    };
    const own = await editor.innerText();
    await editor.locator('strong').dblclick();
    await ask();
    await page.getByRole('button', { name: t('استبدال الجزء المحدد', 'Replace the marked part') }).click();
    await editor.locator('em').waitFor();
    expect(await editor.locator('p').count()).toBe(2);
    await page.getByRole('button', { name: t('إرجاع نصي', 'Bring my text back') }).click();
    expect(await editor.innerText()).toBe(own);
    /* Without a marked part it is about the whole text. */
    /* The editor takes the focus and its marked part back with the next frame. A key before that would be undone by it. */
    await expect.poll(() => editor.evaluate(element => element === document.activeElement)).toBe(true);
    await editor.press('ArrowRight');
    await ask();
    await page.getByRole('button', { name: t('استبدال النص', 'Replace the text') }).click();
    await expect.poll(() => editor.locator('p').count()).toBe(1);
    expect(await editor.locator('script').count()).toBe(0);
    await page.close();
  });

  test('consent is told to the page', async ({ expect }) => {
    const page = await open('AiNotice');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: t('أوافق', 'I agree'), exact: true }).click();
    await page.getByText(t('وافقت، ولن يظهر السؤال مرة أخرى', 'You agreed and are not asked again')).waitFor();
    expect(await page.evaluate(() => localStorage.length + document.cookie.length)).toBe(0);
    await page.close();
  });

  test('ready questions give their id, also from a menu in the menu', async ({ expect }) => {
    const page = await open('QuickPrompts');
    const got = page.locator('p bdi');
    await page.getByRole('button', { name: t('أسلوب ودود', 'Friendlier') }).click();
    expect(await got.textContent()).toBe('friendly');
    await page.getByRole('button', { name: t('اقتراحات أخرى', 'More suggestions') }).click();
    await page.getByRole('menuitem', { name: t('اقترح عنوانًا', 'Suggest a title') }).click();
    expect(await got.textContent()).toBe('title');
    await page.close();
  });

  test('a guided question waits for what is required and gives data', async ({ expect }) => {
    const page = await open('GuidedPrompt');
    const ask = page.getByRole('button', { name: t('اكتب النص', 'Write the text') });
    await ask.click();
    const kind = page.getByRole('combobox', { name: t('نوع النص', 'Kind of text') });
    expect(await kind.getAttribute('aria-invalid')).toBe('true');
    expect(await kind.evaluate(element => element === document.activeElement)).toBe(true);
    await kind.selectOption('mail');
    await ask.click();
    expect(JSON.parse((await page.locator('code').textContent())!)).toEqual({ kind: 'mail', words: 60, price: false });
    await page.close();
  });

  test('a changed version is not dropped without a question', async ({ expect }) => {
    const page = await open('AiVersions', 'changed');
    await page.getByRole('button', { name: t('اكتب مرة أخرى', 'Write again') }).click();
    const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
    await dialog.getByRole('button', { name: t('إبقاء تعديلي', 'Keep my changes') }).click();
    await expect.poll(() => dialog.count()).toBe(0);
    await page.close();
  });

  test('nothing is saved before each suggestion has a decision', async ({ expect }) => {
    const page = await open('AiReview');
    const save = page.getByRole('button', { name: t('حفظ القرارات', 'Save the decisions') });
    const decide = (field: string, choice: string) => page.getByRole('radiogroup', { name: field }).getByRole('radio', { name: choice, exact: true }).check({ force: true });
    await decide(t('الاسم', 'Name'), t('قبول', 'Accept'));
    await save.click();
    await page.getByRole('alert').getByText(t('قرر في كل اقتراح أولًا', 'Decide about each suggestion first')).waitFor();
    expect(await page.getByRole('radiogroup', { name: t('الوزن بالكيلوجرام', 'Weight in kilograms') }).locator('input').first().evaluate(element => element === document.activeElement)).toBe(true);
    await decide(t('الوزن بالكيلوجرام', 'Weight in kilograms'), t('تعديل', 'Change'));
    await page.getByRole('textbox', { name: t('القيمة التي تُحفظ', 'The value that is saved') }).fill('13');
    await decide(t('المجموعة', 'Group'), t('رفض', 'Refuse'));
    expect(await page.locator('.lz-ai-head output').textContent()).toBe(t('راجعت 3 من 3', '3 of 3 reviewed'));
    await save.click();
    expect(JSON.parse((await page.locator('code').textContent())!)).toEqual([
      { id: 'title', choice: 'accepted', value: t('كرسي مكتب شبكي', 'Mesh office chair') }, { id: 'weight', choice: 'changed', value: 13 }, { id: 'group', choice: 'refused', value: 'home' },
    ]);
    await page.close();
  });

  test('all suggestions can be refused in one step', async ({ expect }) => {
    const page = await open('AiReview');
    await page.getByRole('button', { name: t('رفض الكل', 'Refuse all') }).click();
    await page.getByRole('button', { name: t('حفظ القرارات', 'Save the decisions') }).click();
    expect((JSON.parse((await page.locator('code').textContent())!) as { choice: string }[]).map(one => one.choice)).toEqual(['refused', 'refused', 'refused']);
    await page.close();
  });

  test('everything fits a phone', async ({ expect }) => {
    for (const name of ['AiNotice', 'AiAnswer', 'QuickPrompts', 'GuidedPrompt', 'AiWritingAssistant', 'AiReview']) {
      // oxlint-disable-next-line no-await-in-loop -- one page after the other keeps the machine free
      const page = await open(name, '', 320);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await page.locator('[class*="lz-ai-"]').first().waitFor();
      // oxlint-disable-next-line no-await-in-loop -- the same
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(320);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await page.close();
    }
  });
});
