import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, newPerson, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-18.4: workflows, categories and own fields, and the values of these fields on a task. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const wide = { width: 1280, height: 760 };
const menu = async (page: Page, row: string, record: string, item: string) => {
  await page.locator(row).getByRole('button', { name: new RegExp(record) }).last().click();
  await page.getByRole('menuitem', { name: item, exact: true }).click();
};

test('a workflow is copied, gets a status and a condition, and a removed status hands its tasks over', async () => {
  const page = await open(browser, 'app-ar', '/tasks/settings');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'سير عمل جديد' }).click();
  const editor = page.getByRole('dialog', { name: 'سير عمل جديد' });
  await editor.getByRole('button', { name: 'إضافة حالة' }).click();
  /* What is missing is named at once, and nothing is sent. */
  await editor.getByRole('button', { name: 'حفظ', exact: true }).click();
  await editor.getByRole('link', { name: 'اكتب الاسم بالعربية.' }).waitFor();
  await editor.getByRole('link', { name: 'لكل حالة اسم بالعربية.' }).click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('INPUT');
  await page.keyboard.type('عند المورد');
  await editor.getByLabel('الاسم بالعربية').first().fill('الشراء');
  await editor.getByRole('button', { name: 'إضافة شرط' }).click();
  const rule = editor.getByRole('group', { name: 'الشرط 1' });
  await rule.getByLabel('من', { exact: false }).first().selectOption({ index: 1 });
  await rule.getByLabel('إلى').selectOption({ label: 'عند المورد' });
  await rule.getByLabel('الحقول المطلوبة').click();
  await page.getByRole('listbox').getByRole('option').first().click();
  await page.keyboard.press('Escape');
  await check(page, errors);
  await page.setViewportSize(wide);
  await editor.getByRole('button', { name: 'حفظ', exact: true }).click();
  await editor.waitFor({ state: 'detached' });
  const id = sql<number>(`SELECT "WorkflowId" FROM "TaskWorkflows" WHERE "ArabicName" = 'الشراء'`);
  const added = sql<number>(`SELECT "StatusId" FROM "TaskStatuses" WHERE "WorkflowId" = ${id} AND "ArabicName" = 'عند المورد'`);
  expect(sql(`SELECT json_agg("Needs") FROM "TaskTransitions" WHERE "ToStatusId" = ${added}`)).toEqual([['AssigneeId']]);

  const { ProjectId: projectId } = await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Name: 'مشتريات', Code: 'BUY1', Visibility: 'private', WorkflowId: id } });
  const { TaskId: task } = await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: 'توريد ورق', ProjectId: projectId, StatusId: added } });
  await menu(page, `[data-workflow="${id}"]`, 'الشراء', 'تعديل');
  const again = page.getByRole('dialog', { name: 'تعديل «الشراء»' });
  await again.getByRole('button', { name: 'إزالة «عند المورد»' }).click();
  const place = again.getByLabel('بدل «عند المورد»');
  const other = (await place.locator('option').allTextContents()).at(-1)!;
  await place.selectOption({ label: other });
  await again.getByRole('button', { name: 'حفظ', exact: true }).click();
  await again.waitFor({ state: 'detached' });
  expect(sql(`SELECT to_json(s."ArabicName") FROM "Tasks" t JOIN "TaskStatuses" s USING ("StatusId") WHERE t."TaskId" = ${task}`)).toBe(other);

  /* A workflow that a project uses stays, and the dialog says why. */
  await menu(page, `[data-workflow="${id}"]`, 'الشراء', 'حذف');
  const question = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await question.getByRole('button', { name: 'حذف', exact: true }).click();
  await question.getByText('مشاريع تستخدم سير العمل هذا').waitFor();
  await question.getByRole('button', { name: 'إلغاء' }).click();
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 90_000);

test('an own field is added and filled in on a task, and a category is replaced', async () => {
  /* The fields of a task stand in tabs only in the usual layout, and another test file chooses the other one for its person. */
  newPerson('own-fields', 'Person With Fields');
  const page = await open(browser, 'own-fields', '/tasks/settings?part=fields');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'New field' }).click();
  const editor = page.getByRole('dialog', { name: 'New field' });
  await editor.getByLabel('Arabic name').fill('طريقة التركيب');
  await editor.getByLabel('English name').fill('Assembly');
  await editor.getByLabel('Kind').selectOption({ label: 'Choice from a list' });
  await editor.getByLabel('Choice 1').first().fill('في المتجر');
  await editor.getByLabel('Choice 1 in English').fill('In the shop');
  await editor.getByLabel('Choice 2').first().fill('عند العميل');
  await editor.getByLabel('Choice 2 in English').fill('At the customer');
  await check(page, errors);
  await page.setViewportSize(wide);
  await editor.getByRole('button', { name: 'Save', exact: true }).click();
  await editor.waitFor({ state: 'detached' });
  await page.getByText('Assembly', { exact: true }).waitFor();
  await settled(page);
  await check(page, errors);

  await page.setViewportSize(wide);
  await page.getByRole('tab', { name: 'Categories' }).click();
  for (const [arabic, english] of [['نقل', 'Moving'], ['تركيب', 'Assembling']] as const) {
    await page.getByRole('button', { name: 'New category' }).click();
    const form = page.getByRole('dialog', { name: 'New category' });
    await form.getByLabel('Arabic name').fill(arabic);
    await form.getByLabel('English name').fill(english);
    await form.getByRole('button', { name: 'Save', exact: true }).click();
    await form.waitFor({ state: 'detached' });
  }
  const category = (name: string) => sql<number>(`SELECT "CategoryId" FROM "TaskCategories" WHERE "EnglishName" = '${name}'`);
  const [old, next] = [category('Moving'), category('Assembling')];
  const { TaskId: task } = await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: 'Deliver a desk', CategoryId: old } });
  await menu(page, `[data-category="${old}"]`, 'Moving', 'Delete');
  const remove = page.getByRole('dialog', { name: /Moving/ });
  await remove.getByLabel('Category of its tasks afterwards').selectOption({ label: 'Assembling' });
  await remove.getByRole('button', { name: 'Delete', exact: true }).click();
  await remove.waitFor({ state: 'detached' });
  expect(sql(`SELECT "CategoryId" FROM "Tasks" WHERE "TaskId" = ${task}`)).toBe(next);

  await page.goto(`/tasks/${task}#fields`);
  await page.getByLabel('Assembly').selectOption({ label: 'At the customer' });
  await page.getByRole('tabpanel').getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => sql(`SELECT to_json(c."EnglishName") FROM "TaskFieldValues" v JOIN "TaskFieldChoices" c USING ("ChoiceId") WHERE v."TaskId" = ${task}`)).toBe('At the customer');
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 90_000);
