import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, newPerson, open, settled, sql } from './app.ts';
import { check } from './check.ts';

/* TM-17.2: a report with its filters, its picture, the tasks behind a number, and its file. */
let browser: Browser;
beforeAll(async () => { newPerson('own-reports', 'هناء'); browser = await launch(); });
afterAll(async () => { await browser.close(); });

const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); return errors; };
const wide = { width: 1280, height: 900 };
const add = async (page: Page, Entity: object) => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
const project = async (page: Page, Code: string, Name: string, Members: object[] = []) => (await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Name, Code, Visibility: 'private', Members } })).ProjectId;
const doneStatus = () => sql<number>(`SELECT s."StatusId" FROM "TaskStatuses" s JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."IsDefault" AND s."Category" = 'done'`);

test('a report counts, opens the tasks behind a number, and gives the same as a file', async () => {
  const page = await open(browser, 'app-ar', '/tasks/projects');
  const errors = errorsOf(page);
  /* The other tests add projects at the same time, and a chart with too many columns is left out. So the report is about the tasks of one person. */
  const AssigneeId = sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = 'own-reports'`);
  const members = [{ UserId: AssigneeId, Role: 'member' }];
  const [one, two] = [await project(page, 'REP1', 'تقرير أ', members), await project(page, 'REP2', 'تقرير ب', members)];
  const StatusId = doneStatus();
  await add(page, { Title: 'منجزة في المشروع أ', ProjectId: one, StatusId, AssigneeId });
  await add(page, { Title: 'مفتوحة في المشروع أ', ProjectId: one, Priority: 'high', AssigneeId });
  await add(page, { Title: 'مفتوحة في المشروع ب', ProjectId: two, AssigneeId });
  await page.setViewportSize(wide);
  await page.goto(`/tasks/reports?by=project&person=${AssigneeId}`);
  const row = page.locator(`tr[data-row="${one}"]`);
  await row.waitFor();
  /* Added, completed and the share: one of two. */
  expect(await row.getByRole('cell').allTextContents()).toEqual(['2', '1', '50%']);
  await page.locator('.lz-chart').first().waitFor();
  await settled(page);
  await check(page, errors);

  await page.setViewportSize(wide);
  await row.getByRole('button', { name: /اكتملت: 1/ }).click();
  const behind = page.getByRole('dialog');
  await behind.getByRole('link', { name: 'منجزة في المشروع أ' }).waitFor();
  expect(await behind.locator('[data-task]').count()).toBe(1);
  expect(new URL(page.url()).searchParams.get('row')).toBe(String(one));
  /* The address opens the same tasks again. */
  await page.reload();
  await page.getByRole('dialog').getByRole('link', { name: 'منجزة في المشروع أ' }).waitFor();
  await settled(page);
  await check(page, errors);
  await page.setViewportSize(wide);
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'detached' });

  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تصدير' }).click().then(() => page.getByRole('menuitem', { name: /CSV/ }).click())]);
  expect(file.suggestedFilename()).toMatch(/^tasks-completion.*\.csv$/);
  const text = await new Response(await file.createReadStream() as unknown as ReadableStream).text();
  expect(text).toContain('تقرير أ');
  await page.context().close();
}, 90_000);

test('a report about one project asks for it, and filters stay in the address', async () => {
  const page = await open(browser, 'app-en', '/tasks/projects');
  const errors = errorsOf(page);
  const id = await project(page, 'BURN', 'Burning down');
  await add(page, { Title: 'Left to do', ProjectId: id, EstimatedMinutes: 90 });
  await page.setViewportSize(wide);
  await page.goto('/tasks/reports');
  await page.getByLabel('Report', { exact: true }).selectOption({ label: 'Burndown' });
  await page.getByText('This report is about one project').waitFor();
  await page.getByLabel('Project').fill('Burning');
  await page.getByRole('option', { name: /Burning down/ }).click();
  await page.getByRole('row').last().getByText('1.5 h').waitFor();
  expect(new URL(page.url()).search).toBe(`?report=burndown&project=${id}`);
  await page.getByText('How the numbers are made').click();
  await settled(page);
  await check(page, errors);
  await page.context().close();
}, 90_000);
