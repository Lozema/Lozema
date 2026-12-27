import fs from 'node:fs';
import { createRequire } from 'node:module';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { bridgeFolders } from '../lib/framework.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { scenes } from '../visual/scenes.mjs';

/* CX-08: a tree in the grid of the framework that asks for one branch at a time. The server is played here: 100,000 records, ten below each. */
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let browser: Browser;
let server: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  browser = await launch();
  server = await serve(ROOT, await bridgeFolders(ROOT));
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

type Lang = 'ar' | 'en';
interface Options { ordered?: boolean; boxes?: boolean; cells?: boolean; long?: boolean }
interface Asked { Branch?: { Of?: number }; Above?: number[]; ContainsText?: string; Skip?: number; Take?: number }
const ALL = 100_000;
const words = {
  ar: { open: 'ArrowLeft', close: 'ArrowRight', again: 'إعادة المحاولة', where: 'اختر الصف الذي ينتقل', top: 'إلى المستوى الأول', cancel: 'إلغاء', far: 'نقل إلى مكان آخر…', back: 'لم يُنقل' },
  en: { open: 'ArrowRight', close: 'ArrowLeft', again: 'Try again', where: 'Choose the row that', top: 'To the top level', cancel: 'Cancel', far: 'Move somewhere else…', back: 'was not moved' },
};

async function open(lang: Lang, { ordered = false, boxes = false, cells = true, long = false }: Options = {}) {
  const url = `/load-tree-${lang}-${ordered}-${boxes}-${cells}-${long}`;
  const html = scenes(ROOT).find(one => one.name === 'bridge-fields')!.html(lang).replace('data-part="fields"', 'data-part=""');
  const map = '<script type="importmap">{"imports":{"@lozema/core":"/src/Lozema.Core/dist/lozema-core.js"}}</script><link rel="stylesheet" href="/src/Lozema.Bridge/dist/lozema-bridge-list-tree.css">';
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="haly">${map}${html}<script type="module">import * as rows from '/src/Lozema.Bridge/dist/lozema-bridge-list-tree.js'; window.rows = rows;</script></html>`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 1300 } });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const asked: Asked[] = [];
  /* What people moved. */
  const parents = new Map<number, number>();
  const parentOf = (id: number) => parents.get(id) ?? Math.floor((id - 1) / 10);
  const state = { isDown: false, wait: 0, version: 1 };
  const row = (id: number) => ({ id, parent: parentOf(id) || null, name: `Record ${id}`, hasBelow: long ? id === 1 : id * 10 + 1 <= ALL || [...parents.values()].includes(id), version: state.version });
  const below = (id: number) => {
    const usual = long && id === 1 ? Array.from({ length: 1200 }, (_, at) => 20_000 + at) : Array.from({ length: 10 }, (_, at) => id * 10 + 1 + at).filter(one => one <= ALL && !parents.has(one));
    return [...usual, ...[...parents].filter(([, parent]) => parent === id).map(([one]) => one)].map(row);
  };
  await page.route('**/Demo/Tree/List', async route => {
    const request = route.request().postDataJSON() as Asked;
    asked.push(request);
    if (state.wait) await new Promise(done => setTimeout(done, state.wait));
    if (state.isDown) return route.fulfill({ status: 500, contentType: 'application/json', body: '{"Error":{"Message":"no"}}' });
    let found = request.Branch ? below(request.Branch.Of ?? 0) : [];
    if (request.ContainsText) found = [row(Number(request.ContainsText)), row(12)];
    if (request.Above) {
      const above = new Set<number>();
      for (const one of request.Above) for (let at = parentOf(one); at; at = parentOf(at)) above.add(at);
      found = [...above].map(row);
    }
    const Entities = found.slice(request.Skip ?? 0, (request.Skip ?? 0) + (request.Take || 1000));
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ Entities, TotalCount: found.length }) });
  });
  await page.exposeFunction('moved', (id: number, parent: number | null) => { parents.set(id, parent ?? 0); state.version += 1; return row(id); });
  await page.goto(server.url + url);
  await page.waitForFunction(() => 'rows' in window);
  await page.evaluate(async which => {
    await document.fonts.ready;
    const { Serenity: S, rows, moved } = window as unknown as Record<string, any>;
    const box = window as unknown as Record<string, any>;
    Object.assign(window, { moves: [], choices: [], refuse: null });
    class List extends (S.EntityGrid as new (props: object) => any) {
      getIdProperty() { return 'id'; }
      getService() { return 'Demo/Tree'; }
      getInitialTitle() { return 'Records'; }
      usePager() { return false; }
      getDefaultSortBy() { return which.ordered ? [] : ['name']; }
      createColumns() { return [['name', 420], ['id', 160]].map(([field, width]) => ({ id: field, field, name: field, width, sortable: true })); }
      getSlickOptions() { return { ...super.getSlickOptions(), enableCellNavigation: which.cells }; }
      afterInit() {
        super.afterInit();
        box['tree'] = rows.loadTree(this, {
          ask: async (request: object) => {
            const answer = await fetch('/Services/Demo/Tree/List', { method: 'POST', body: JSON.stringify(request) });
            if (!answer.ok) throw new Error('no');
            return answer.json();
          },
          parentOf: (item: any) => item.parent, hasMore: (item: any) => item.hasBelow, nameOf: (item: any) => item.name, toggle: 'name', isOrdered: which.ordered,
          onMove: async (move: any) => {
            box['moves'].push([move.row.id, move.parent?.id ?? null, move.after?.id ?? null, move.before?.id ?? null, move.row.version]);
            return box['refuse'] ?? moved(move.row.id, move.parent?.id ?? null);
          },
          canMoveTo: (_: any, parent: any) => parent?.id !== 5,
          ...(which.boxes ? { onChosen: (keys: any[], change: any) => { box['choices'].push([keys, change.row.id, change.isChosen]); } } : {}),
        });
      }
    }
    const at = document.querySelector<HTMLElement>('[data-at="grid"]')!;
    at.style.blockSize = '900px';
    box['list'] = new List({ element: at });
    box['list'].slickGrid.resizeCanvas();
  }, { ordered, boxes, cells });
  await page.waitForFunction(() => document.querySelector('.slick-row[data-row="0"]'));
  return { page, asked, state, errors };
}
const nameOf = (id: number) => `Record ${id}`;
const rowOf = (page: Page, id: number) => page.locator('.slick-row').filter({ has: page.getByText(nameOf(id), { exact: true }) });
const cellOf = (page: Page, id: number) => rowOf(page, id).locator('.slick-cell').first();
const turn = (page: Page, id: number) => rowOf(page, id).locator('.s-TreeToggle').click();
/** What is shown, from the top, each with its level. */
const shown = (page: Page) => page.evaluate(() => (window as any).list.view.getItems().map((item: any) => `${'.'.repeat(item['_indent'])}${item.id}`).join(' ') as string);
const seen = (page: Page, text: string) => expect.poll(() => shown(page)).toBe(text);
const TOP = '1 2 3 4 5 6 7 8 9 10';
const faults = async (page: Page) => {
  await page.evaluate(axe);
  return page.evaluate(async () => {
    const { violations } = await (window as unknown as { axe: { run: (at: string) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run('[data-at="grid"]');
    return violations.map(one => `${one.id}: ${one.nodes[0]?.html}`);
  });
};
const focused = (page: Page) => page.evaluate(() => document.activeElement?.closest('.slick-row')?.querySelector('.slick-cell')?.textContent?.trim());
const get = (page: Page, name: string) => page.evaluate(one => (window as any)[one], name);
const spoken = (page: Page) => page.locator('.lz-tree-tell > output').textContent();

describe.each(['ar', 'en'] as const)('%s', lang => {
  const w = words[lang];

  test('a tree of 100,000 records opens with one request, and each branch with one more', async () => {
    const { page, asked, errors } = await open(lang);
    await seen(page, TOP);
    expect(asked.map(one => one.Branch)).toEqual([{}]);
    expect(await rowOf(page, 1).getAttribute('aria-expanded')).toBe('false');
    await turn(page, 1);
    await seen(page, `1 .11 .12 .13 .14 .15 .16 .17 .18 .19 .20 ${TOP.slice(2)}`);
    expect(asked.map(one => one.Branch)).toEqual([{}, { Of: 1 }]);
    expect([await rowOf(page, 1).getAttribute('aria-expanded'), await rowOf(page, 12).getAttribute('aria-level')]).toEqual(['true', '2']);
    /* Closed and opened again: nothing is asked. */
    await turn(page, 1);
    await seen(page, TOP);
    await turn(page, 1);
    await expect.poll(() => rowOf(page, 12).count()).toBe(1);
    expect(asked.length).toBe(2);
    /* Sorted down, each row still stands below its own. */
    await page.locator('.slick-header-column[data-id="id"]').click();
    await page.locator('.slick-header-column[data-id="id"]').click();
    await seen(page, '10 9 8 7 6 5 4 3 2 1 .20 .19 .18 .17 .16 .15 .14 .13 .12 .11');
    expect(asked.length).toBe(2);
    expect(await faults(page)).toEqual([]);
    /* The list is read again. What is open stays open, and is asked for again. */
    await page.evaluate(() => (window as any).list.refresh());
    await expect.poll(() => asked.length).toBe(4);
    expect(await shown(page)).toContain('1 .20 .19');
    expect(errors).toEqual([]);
    await page.close();
  });

  test('the keys open, go in and come back, and the focus stays with the row', async () => {
    const { page, state } = await open(lang);
    await cellOf(page, 2).click();
    /* Long enough that a slow machine still presses the next key before the answer. */
    state.wait = 1500;
    await page.keyboard.press(w.open);
    await expect.poll(() => rowOf(page, 2).getAttribute('aria-busy')).toBe('true');
    /* Another branch arrives above, so the row stands further down now. */
    await page.keyboard.press('ArrowDown');
    expect(await focused(page)).toBe(nameOf(3));
    await expect.poll(() => rowOf(page, 21).count(), { timeout: 10_000 }).toBe(1);
    expect(await focused(page)).toBe(nameOf(3));
    for (const key of ['ArrowUp', w.close]) await page.keyboard.press(key);
    expect(await focused(page)).toBe(nameOf(2));
    await page.keyboard.press(w.close);
    await seen(page, TOP);
    expect(await focused(page)).toBe(nameOf(2));
    await page.close();
  });

  test('a branch that fails says so and can be asked for again, and a long one comes in parts', async () => {
    const { page, asked, state } = await open(lang, { long: true });
    state.isDown = true;
    await turn(page, 1);
    await page.getByRole('alert').getByText(nameOf(1)).waitFor();
    expect(await rowOf(page, 1).getAttribute('aria-expanded')).toBe('false');
    state.isDown = false;
    asked.length = 0;
    await page.getByRole('button', { name: w.again }).click();
    await expect.poll(async () => (await shown(page)).split(' ').length).toBe(1210);
    expect(asked.map(one => one.Skip)).toEqual([0, 500, 1000]);
    expect(await page.getByRole('alert').textContent()).toBe('');
    await page.close();
  });

  test('a search shows what is found with the rows above it, and afterwards the tree is as it was', async () => {
    const { page, asked } = await open(lang);
    await turn(page, 3);
    await expect.poll(() => rowOf(page, 31).count()).toBe(1);
    asked.length = 0;
    expect(await page.evaluate(() => (window as any).tree.find('54321'))).toEqual({ shown: 2, found: 2 });
    await seen(page, '1 .12 5 .54 ..543 ...5432 ....54321');
    expect(asked).toEqual([{ ContainsText: '54321', Take: 200 }, { Above: [54_321, 12] }]);
    /* What was found has more below it. */
    await turn(page, 12);
    await expect.poll(() => rowOf(page, 121).count()).toBe(1);
    await page.evaluate(() => (window as any).tree.find(''));
    await seen(page, '1 2 3 .31 .32 .33 .34 .35 .36 .37 .38 .39 .40 4 5 6 7 8 9 10');
    await page.close();
  });

  test('a row is moved with the pointer, the menu and the keys', async () => {
    const { page, asked } = await open(lang);
    const drag = async (from: number, to: number) => {
      const [a, b] = [(await cellOf(page, from).boundingBox())!, (await cellOf(page, to).boundingBox())!];
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 8);
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    };
    await drag(9, 2);
    expect(await rowOf(page, 2).getAttribute('data-over')).toBe('inside');
    await page.mouse.up();
    /* The branch opens and holds it. */
    await seen(page, '1 2 .9 .21 .22 .23 .24 .25 .26 .27 .28 .29 .30 3 4 5 6 7 8 10');
    expect(await get(page, 'moves')).toEqual([[9, 2, null, null, 1]]);
    expect(await spoken(page)).toContain(nameOf(2));
    /* The page says that nothing goes below this one. */
    await drag(8, 5);
    expect(await rowOf(page, 5).getAttribute('aria-disabled')).toBe('true');
    await page.mouse.up();
    expect((await get(page, 'moves')).length).toBe(1);

    /* Out again with a key, to the level above. */
    await cellOf(page, 9).click();
    await page.keyboard.press(`Alt+${w.close}`);
    await seen(page, '1 2 .21 .22 .23 .24 .25 .26 .27 .28 .29 .30 3 4 5 6 7 8 9 10');
    await expect.poll(() => focused(page)).toBe(nameOf(9));
    expect((await get(page, 'moves')).at(-1)).toEqual([9, null, null, null, 2]);

    /* From the menu: the place is chosen with a press or with Enter. */
    const far = () => page.evaluate(text => { const { tree, list } = window as any; tree.menuOf(list.view.getItemById(8)).find((one: any) => one.text === text).onSelect(); }, w.far);
    await far();
    await page.getByText(w.where).waitFor();
    expect(await faults(page)).toEqual([]);
    expect([await rowOf(page, 5).getAttribute('aria-disabled'), await page.getByRole('button', { name: w.top }).isDisabled()]).toEqual(['true', true]);
    await page.keyboard.press('Escape');
    expect(await page.getByText(w.where).count()).toBe(0);
    await far();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await get(page, 'moves')).at(-1)).toEqual([8, 7, null, null, 1]);
    await expect.poll(() => focused(page)).toBe(nameOf(8));

    /* Somebody else moved it first. The reason is read out, and the list is read again. */
    await page.evaluate(() => { (window as any).refuse = 'Changed by Mona.'; });
    asked.length = 0;
    await cellOf(page, 8).click();
    await page.keyboard.press(`Alt+${w.close}`);
    await expect.poll(() => page.getByRole('alert').textContent()).toContain('Changed by Mona.');
    expect(await page.getByRole('alert').textContent()).toContain(w.back);
    await expect.poll(() => asked.length).toBe(3);
    expect(await shown(page)).toContain('7 .8 .71');
    await page.close();
  });

  test('where people put the rows in order, one goes between two others', async () => {
    const { page } = await open(lang, { ordered: true });
    await seen(page, '1 2 3 4 5 6 7 8 9 10');
    const [from, to] = [(await cellOf(page, 6).boundingBox())!, (await cellOf(page, 2).boundingBox())!];
    await page.mouse.move(from.x + 200, from.y + 8);
    await page.mouse.down();
    await page.mouse.move(to.x + 200, to.y + 8);
    await page.mouse.move(to.x + 200, to.y + 3);
    expect(await rowOf(page, 2).getAttribute('data-over')).toBe('before');
    await page.mouse.up();
    await seen(page, '1 6 2 3 4 5 7 8 9 10');
    await cellOf(page, 6).click();
    await page.keyboard.press('Alt+ArrowDown');
    await seen(page, '1 2 6 3 4 5 7 8 9 10');
    expect(await get(page, 'moves')).toEqual([[6, null, 1, 2, 1], [6, null, 2, 3, 2]]);
    await page.keyboard.press(`Alt+${w.open}`);
    await seen(page, '1 2 .21 .22 .23 .24 .25 .26 .27 .28 .29 .30 .6 3 4 5 7 8 9 10');
    /* Sorted by a column there is no place between two rows. */
    await page.locator('.slick-header-column[data-id="id"]').click();
    expect(await page.evaluate(() => { const { tree, list } = window as any; return tree.menuOf(list.view.getItemById(3)).length; })).toBe(1);
    await page.close();
  });

  test('a chosen row stands for all below it', async () => {
    const { page } = await open(lang, { boxes: true });
    const box = (id: number) => rowOf(page, id).getByRole('checkbox');
    await cellOf(page, 1).click();
    await page.keyboard.press('Space');
    expect(await box(1).getAttribute('aria-checked')).toBe('true');
    await turn(page, 1);
    await expect.poll(() => rowOf(page, 12).count()).toBe(1);
    expect(await box(12).getAttribute('aria-checked')).toBe('true');
    await box(12).click();
    expect([await box(1).getAttribute('aria-checked'), await box(12).getAttribute('aria-checked')]).toEqual(['mixed', 'false']);
    expect((await get(page, 'choices')).at(-1)).toEqual([[11, 13, 14, 15, 16, 17, 18, 19, 20], 12, false]);
    expect(await faults(page)).toEqual([]);

    /* In a search only some of a branch are there. The others stay chosen when one of them is left out. */
    await page.evaluate(() => { const { tree } = window as any; tree.choose([5]); return tree.find('54321'); });
    await expect.poll(() => rowOf(page, 54_321).count()).toBe(1);
    expect(await box(54_321).getAttribute('aria-checked')).toBe('true');
    await box(543).click();
    await expect.poll(async () => (await get(page, 'choices')).at(-1)).toEqual([[51, 52, 53, 55, 56, 57, 58, 59, 60, 541, 542, 544, 545, 546, 547, 548, 549, 550], 543, false]);
    expect(await box(5).getAttribute('aria-checked')).toBe('mixed');
    await page.close();
  });

  test('in a plain table the marks and the boxes are buttons of their own', async () => {
    const { page } = await open(lang, { boxes: true, cells: false });
    const mark = page.getByRole('button', { name: nameOf(4), exact: true });
    await mark.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => rowOf(page, 41).count()).toBe(1);
    expect(await mark.evaluate(element => element === document.activeElement && element.getAttribute('aria-expanded'))).toBe('true');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect.poll(async () => (await get(page, 'choices')).at(-1)).toEqual([[4], 4, true]);
    expect(await faults(page)).toEqual([]);
    await page.close();
  });
});
