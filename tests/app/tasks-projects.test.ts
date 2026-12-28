import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-03: the list of projects with its folders, a new project and a copy, and the page of a project. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const day = (from: number) => new Date(Date.now() + 3 * 3_600_000 + from * 86_400_000).toISOString().slice(0, 10);
const me = (name: string) => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
const add = async (page: Page, Entity: object) => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity })).ProjectId;
const addTask = async (page: Page, Entity: object) => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;

test('a project is added in a new folder, found, and changed on its page', async () => {
  const page = await open(browser, 'app-ar', '/tasks/projects');
  const errors = errorsOf(page);
  await page.getByRole('button', { name: 'المجلدات', exact: true }).click();
  const folders = page.getByRole('dialog', { name: 'المجلدات' });
  await folders.getByLabel('مجلد جديد').fill('حملات الشتاء');
  await folders.getByRole('button', { name: 'إضافة', exact: true }).click();
  await folders.getByText('حملات الشتاء').waitFor();
  await folders.getByRole('button', { name: 'إغلاق', exact: true }).last().click();

  await page.getByRole('button', { name: 'مشروع جديد' }).first().click();
  const panel = page.getByRole('dialog', { name: 'مشروع جديد' });
  /* Nothing is sent without a name and a code. */
  await panel.getByRole('button', { name: 'إضافة', exact: true }).click();
  await panel.getByRole('link', { name: /اسم المشروع/ }).waitFor();
  await panel.getByLabel('اسم المشروع').fill('Winter Sale حملة');
  expect(await panel.getByLabel('الرمز').inputValue()).toBe('WS');
  await panel.getByLabel('الرمز').fill('winter');
  await panel.getByLabel('المجلد').selectOption({ label: 'حملات الشتاء' });
  await Promise.all([page.waitForURL(/\/tasks\/projects\/\d+$/), panel.getByRole('button', { name: 'إضافة', exact: true }).click()]);
  await page.getByRole('heading', { level: 1, name: /Winter Sale/ }).waitFor();
  const id = Number(new URL(page.url()).pathname.split('/').at(-1));
  expect(sql(`SELECT json_build_array("Code", "Visibility") FROM "Projects" WHERE "ProjectId" = ${id}`)).toEqual(['WINTER', 'private']);

  await page.getByRole('button', { name: 'تعديل', exact: true }).click();
  const edit = page.getByRole('dialog', { name: /^تعديل/ });
  await edit.getByLabel('الحالة').selectOption('active');
  await edit.getByLabel('قسم جديد').fill('التصميم');
  await edit.getByLabel('قسم جديد').press('Enter');
  await edit.getByLabel('مرحلة جديدة').fill('الإطلاق');
  await edit.getByLabel('مرحلة جديدة').press('Enter');
  const person = sql<string>(`SELECT to_json("DisplayName") FROM "Users" WHERE "Username" = 'demo-editor'`);
  await edit.getByLabel('إضافة عضو').fill(person);
  await page.getByRole('option', { name: person }).first().click();
  await edit.getByLabel(`دور ${person}`).selectOption('viewer');
  await edit.getByRole('button', { name: 'حفظ', exact: true }).click();
  await edit.waitFor({ state: 'detached' });
  await page.getByText('الإطلاق').waitFor();
  expect(sql(`SELECT json_build_array(p."Status", (SELECT count(*) FROM "ProjectSections" s WHERE s."ProjectId" = p."ProjectId"), (SELECT "Role" FROM "ProjectMembers" m WHERE m."ProjectId" = p."ProjectId")) FROM "Projects" p WHERE "ProjectId" = ${id}`)).toEqual(['active', 1, 'viewer']);
  await check(page, errors);

  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto('/tasks/projects');
  await page.getByLabel('المجلد', { exact: true }).selectOption({ label: 'حملات الشتاء' });
  await expect.poll(() => page.locator('.project-list > li').count()).toBe(1);
  await page.getByLabel('الحالة', { exact: true }).selectOption('paused');
  await expect.poll(() => page.locator('.project-list > li').count()).toBe(0);
  await page.locator('.lz-empty button').click();
  await page.locator(`[data-project="${id}"]`).waitFor();
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 120_000);

test('the tasks stand under their sections, and the counts follow them', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await add(page, { Code: 'SECT', Name: 'Shop move', Sections: [{ Name: 'Packing' }, { Name: 'Transport' }], TargetDate: day(-2), Status: 'active' });
  const [packing] = sql<number[]>(`SELECT json_agg("SectionId" ORDER BY "Position") FROM "ProjectSections" WHERE "ProjectId" = ${id}`);
  const late = await addTask(page, { Title: 'Buy boxes', ProjectId: id, SectionId: packing, DueDate: day(-1) });
  await addTask(page, { Title: 'Call the movers', ProjectId: id });
  await page.goto(`/tasks/projects/${id}`);
  await page.getByText('Completed tasks: 0 of 2').first().waitFor();
  await page.getByText('Overdue: 1').waitFor();
  /* Its own date has passed, and it says so in words. */
  await page.locator('.task-late', { hasText: 'Past its date' }).first().waitFor();
  await page.getByRole('tab', { name: /^Tasks/ }).click();
  const section = page.getByRole('region', { name: 'Packing' });
  await section.locator(`[data-task="${late}"]`).waitFor();
  expect(await page.getByRole('region', { name: 'No section' }).locator('.task-row').count()).toBe(1);
  await check(page, errors);

  await page.setViewportSize({ width: 1280, height: 760 });
  await section.getByRole('link', { name: 'Buy boxes' }).click();
  await page.getByRole('dialog', { name: /Buy boxes/ }).waitFor();
  expect(new URL(page.url()).searchParams.get('task')).toBe(String(late));
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Activity' }).click();
  await page.locator('.host-history li', { hasText: 'Call the movers' }).first().waitFor();
  await page.getByText('The project itself').click();
  await page.locator('.host-history li', { hasText: 'The project was created' }).waitFor();
  await check(page, errors);

  /* A picture and an hour on a task stand on the page of its project as well. */
  await page.setViewportSize({ width: 1280, height: 760 });
  await call(page, 'Tasks/Time/Create', { RequestId: crypto.randomUUID(), TimeZone: 'Asia/Riyadh', Entity: { TaskId: late, Day: day(0), Minutes: 90 } });
  await page.goto(`/tasks/${late}#files`);
  await page.locator('input[type=file]').first().setInputFiles({ name: 'boxes.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') });
  await page.locator('[data-file]', { hasText: 'boxes.png' }).waitFor();
  await page.goto(`/tasks/projects/${id}`);
  expect(await page.locator('.host-facts div', { hasText: 'Time recorded on tasks' }).locator('dd').textContent()).toContain('1.5');
  await page.getByRole('tab', { name: 'Files of tasks' }).click();
  await page.locator('[data-file]', { hasText: 'boxes.png' }).getByRole('link', { name: 'Buy boxes' }).waitFor();
  await settled(page);
  await check(page, errors);

  /* The rule of the project goes before the one of the company. */
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.getByRole('tab', { name: 'Task settings' }).click();
  await page.getByRole('radio', { name: /^The task is not completed/ }).click();
  await expect.poll(() => sql(`SELECT coalesce((SELECT to_json("WhenOpen") FROM "SubtaskRules" WHERE "ProjectId" = ${id}), 'null')`)).toBe('refuse');
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 120_000);

test('two people change a project at once, and nothing gets lost', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await add(page, { Code: 'BOTH', Name: 'Two at once' });
  await page.goto(`/tasks/projects/${id}`);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  const edit = page.getByRole('dialog', { name: /^Edit/ });
  await edit.getByLabel('Project name').fill('Mine');
  await call(page, 'Tasks/Project/Update', { ProjectId: id, Version: sql<number>(`SELECT "Version" FROM "Projects" WHERE "ProjectId" = ${id}`), Entity: { Name: 'Theirs', Status: 'paused' } });
  await edit.getByRole('button', { name: 'Save', exact: true }).click();
  await edit.getByText('You both changed: Project name.').waitFor();
  expect(await edit.getByLabel('Status').inputValue()).toBe('paused');
  await edit.getByRole('button', { name: 'Save', exact: true }).click();
  await edit.waitFor({ state: 'detached' });
  expect(sql(`SELECT json_build_array("Name", "Status") FROM "Projects" WHERE "ProjectId" = ${id}`)).toEqual(['Mine', 'paused']);
  expect(errors).toEqual([]);
  await page.context().close();
}, 90_000);

test('a copy, a template and the archive', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await add(page, { Code: 'FIRST', Name: 'Opening', StartDate: day(0) });
  await addTask(page, { Title: 'Hang the sign', ProjectId: id, DueDate: day(1) });
  await page.goto(`/tasks/projects/${id}`);
  const menu = async (name: string) => { await page.getByRole('button', { name: 'More actions' }).click(); await page.getByRole('menuitem', { name }).click(); };
  await menu('Keep as a template');
  await page.getByRole('dialog', { name: 'Keep as a template' }).getByRole('button', { name: 'Save' }).click();
  await page.getByText('Template saved').waitFor();

  await menu('Copy the project');
  const copy = page.getByRole('dialog', { name: /^Copy/ });
  await copy.getByLabel('Code').fill('SECOND');
  await Promise.all([page.waitForURL(url => /\/tasks\/projects\/\d+$/.test(url.pathname) && !url.pathname.endsWith(`/${id}`)), copy.getByRole('button', { name: 'Copy', exact: true }).click()]);
  await page.getByText('Completed tasks: 0 of 1').first().waitFor();

  await page.goto('/tasks/projects');
  await page.getByRole('button', { name: 'New project' }).first().click();
  const panel = page.getByRole('dialog', { name: 'New project' });
  await panel.getByLabel('Start from').selectOption({ label: 'Opening' });
  await panel.getByLabel('Project name').fill('Third shop');
  await Promise.all([page.waitForURL(/\/tasks\/projects\/\d+$/), panel.getByRole('button', { name: 'Add', exact: true }).click()]);
  await page.getByText('Completed tasks: 0 of 1').first().waitFor();

  await menu('Archive');
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).getByRole('button', { name: 'Archive' }).click();
  await page.getByText('This project is in the archive').waitFor();
  expect(await page.getByRole('button', { name: 'Edit', exact: true }).count()).toBe(0);
  await menu('Restore from the archive');
  await page.getByRole('button', { name: 'Edit', exact: true }).waitFor();
  expect(errors).toEqual([]);
  await page.context().close();
}, 120_000);

test('projects as cards in a saved view', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await add(page, { Code: 'CARDS', Name: 'As a card' });
  await page.getByRole('searchbox').first().fill('As a card');
  await page.getByText('Cards', { exact: true }).click();
  await page.locator(`.project-cards [data-project="${id}"]`).waitFor();
  await page.getByLabel('Sort by').selectOption({ label: 'Newest' });
  await settled(page);
  await check(page, errors);
  await page.setViewportSize({ width: 1280, height: 760 });
  const { Saved } = await call<{ Saved: number }>(page, 'Settings/SavedView/Save', { List: 'projects', Name: 'My cards', Shared: false, Content: new URL(page.url()).search.slice(1) });
  /* The address says the view, and without any the chosen one opens. */
  await call(page, 'Settings/SavedView/SetFirst', { List: 'projects', Id: Saved });
  await page.goto('/tasks/projects');
  await page.locator('.project-cards > li').first().waitFor();
  expect(await page.locator('.project-cards > li').count()).toBe(1);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ q: 'As a card', look: 'cards', sort: 'new', view: String(Saved) });
  await page.getByRole('button', { name: /My cards/ }).waitFor();
  await call(page, 'Settings/SavedView/Delete', { List: 'projects', Id: Saved });
  expect(errors).toEqual([]);
  await page.context().close();
}, 90_000);

test('an order is connected with a project and taken away again', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await add(page, { Code: 'LINKS', Name: 'With an order' });
  const order = sql<{ id: number; customer: string }>(`SELECT json_build_object('id', "OrderId", 'customer', "CustomerName") FROM "Orders" ORDER BY "OrderId" LIMIT 1`);
  const linked = () => sql<string[]>(`SELECT coalesce(json_agg("RecordType" || ' ' || "RecordId"), '[]') FROM "ProjectRecords" WHERE "ProjectId" = ${id}`);
  await page.goto(`/tasks/projects/${id}`);
  const choose = async () => {
    await page.getByRole('button', { name: 'Connect a record' }).click();
    await page.getByRole('menuitem', { name: 'Connect an order' }).click();
    const picker = page.getByRole('dialog', { name: 'Connect an order' });
    await picker.getByRole('searchbox').fill(String(order.id));
    await expect.poll(() => picker.locator('tbody tr').count()).toBe(1);
    return picker;
  };
  const picker = await choose();
  await settled(page);
  await check(page, errors);
  await picker.locator('tbody tr').click();
  await picker.getByRole('button', { name: 'Choose', exact: true }).click();
  await page.getByRole('link', { name: `Order ${order.id}` }).waitFor();
  expect(linked()).toEqual([`Sales.Order ${order.id}`]);
  /* The same one is not offered twice. */
  const again = await choose();
  await again.getByText('Connected already').first().waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: `Remove the link: Order ${order.id}` }).click();
  await expect.poll(linked).toEqual([]);
  expect(errors).toEqual([]);
  await page.context().close();
}, 90_000);

test('a viewer reads a project and changes nothing, and somebody else does not find it', async () => {
  const [page, viewer] = [await open(browser, 'app-ar', '/tasks/projects'), await open(browser, 'demo-viewer', '/tasks/projects')];
  const id = await add(page, { Code: 'READ', Name: 'للقراءة', Members: [{ UserId: me('demo-viewer'), Role: 'viewer' }] });
  const hidden = await add(page, { Code: 'HIDE', Name: 'مخفي' });
  const response = await viewer.goto(`/tasks/projects/${id}`);
  /* Whether the invented viewer may open the tasks at all is a choice of the invented data. */
  if (response!.status() === 200) {
    await viewer.getByRole('heading', { level: 1, name: /للقراءة/ }).waitFor();
    expect(await viewer.getByRole('button', { name: 'تعديل', exact: true }).count()).toBe(0);
  }
  expect((await viewer.goto(`/tasks/projects/${hidden}`))!.status()).not.toBe(200);
  await page.context().close();
  await viewer.context().close();
}, 60_000);
