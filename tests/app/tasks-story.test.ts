import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, expect, inject, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, newPerson, open, settled, sql } from './app.ts';
import { addTask, dialog, errorsOf, PNG, userId, wide } from './tasks.ts';

/*
 * TM-20.1: the twenty-five scenarios of the order, one after the other, as one story of a shop that opens. Two people work in the real
 * application on the real database, and each step stands on the one before it. What a step needs is done on the page; a service is called
 * only for what somebody else does meanwhile. Each part has its own tests with its borders and its states in the other files.
 */
const LEAD = 'own-story-lead', PARTNER = 'own-story-partner';
const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date()).slice(0, 7);
const on = (day: number) => `${month}-${String(day).padStart(2, '0')}`;

let browser: Browser;
let lead: Page, partner: Page;
let errors: string[], partnerErrors: string[];
let project = 0, sign = 0, lights = 0;
const hosts = new Set<string>();

const watched = (page: Page) => { page.on('request', request => { if (/^https?:/.test(request.url())) hosts.add(new URL(request.url()).host); }); return page; };
const field = <T>(id: number, name: string) => sql<T>(`SELECT coalesce(to_json("${name}"), 'null') FROM "Tasks" WHERE "TaskId" = ${id}`);
const taskOf = (title: string) => sql<number>(`SELECT "TaskId" FROM "Tasks" WHERE "Title" = '${title}' AND "ProjectId" = ${project}`);
const refused = (page: Page, service: string, request: object) => call(page, service, request).then(() => 'allowed', (error: Error) => /"Code":"(\w+)"/.exec(error.message)?.[1] ?? error.message);
/** The tab of a task on its own page. */
const at = (page: Page, id: number, part: string) => page.goto(`/tasks/${id}#${part}`);
async function drag(page: Page, from: Locator, to: Locator) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 + 9, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + Math.min(b.height / 2, 80), { steps: 6 });
  await page.mouse.up();
}

beforeAll(async () => {
  newPerson(LEAD, 'Story Lead');
  newPerson(PARTNER, 'Story Partner');
  browser = await launch();
  lead = watched(await open(browser, LEAD, '/tasks/projects'));
  partner = watched(await open(browser, PARTNER, '/tasks/mine'));
  errors = errorsOf(lead);
  partnerErrors = errorsOf(partner);
}, 60_000);
afterAll(async () => { await browser.close(); });

test('1. a project is created', async () => {
  await lead.getByRole('button', { name: 'New project' }).first().click();
  const panel = lead.getByRole('dialog', { name: 'New project' });
  await panel.getByLabel('Project name').fill('Open the new shop');
  await panel.getByLabel('Code').fill('STORY');
  await Promise.all([lead.waitForURL(/\/tasks\/projects\/\d+$/), panel.getByRole('button', { name: 'Add', exact: true }).click()]);
  project = Number(new URL(lead.url()).pathname.split('/').at(-1));
  await lead.getByRole('button', { name: 'Edit', exact: true }).click();
  const edit = lead.getByRole('dialog', { name: /^Edit/ });
  await edit.getByLabel('Status').selectOption('active');
  await edit.getByLabel('Add a member').fill('Story Partner');
  await lead.getByRole('option', { name: 'Story Partner' }).click();
  await edit.getByRole('button', { name: 'Save', exact: true }).click();
  await edit.waitFor({ state: 'detached' });
  await lead.getByText('Story Partner').first().waitFor();
}, 60_000);

test('2. a task is created in it and assigned', async () => {
  await lead.locator('.lz-btn-main', { hasText: 'New task' }).click();
  await dialog(lead).getByLabel('What needs to be done?').fill('Hang the shop sign');
  const assignee = dialog(lead).getByLabel('Assignee', { exact: true });
  if (!await assignee.isVisible()) await dialog(lead).getByRole('button', { name: 'More fields' }).click();
  await assignee.fill('Story Partner');
  await lead.getByRole('option', { name: 'Story Partner' }).click();
  await dialog(lead).getByRole('button', { name: 'Add', exact: true }).click();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "Tasks" WHERE "ProjectId" = ${project}`), { timeout: 10_000 }).toBe(1);
  sign = taskOf('Hang the shop sign');
  expect(field(sign, 'AssigneeId')).toBe(userId(PARTNER));
  await partner.reload();
  await partner.locator(`[data-task="${sign}"]`).waitFor();
}, 60_000);

test('3. it gets a subtask', async () => {
  await at(lead, sign, 'subtasks');
  const line = lead.getByLabel('New subtask', { exact: true });
  await line.fill('Rent a ladder');
  await line.press('Enter');
  await lead.locator('.task-branch', { hasText: 'Rent a ladder' }).waitFor();
  expect(field(taskOf('Rent a ladder'), 'ParentId')).toBe(sign);
}, 60_000);

test('4. it gets a checklist', async () => {
  await at(lead, sign, 'checklists');
  await lead.getByRole('button', { name: 'New checklist' }).click();
  await lead.getByLabel('Checklist name').fill('Before work');
  await lead.keyboard.press('Enter');
  for (const title of ['Measure the wall', 'Ask the neighbours']) {
    await lead.getByLabel('New item in “Before work”').fill(title);
    await lead.keyboard.press('Enter');
    await lead.locator('.task-check', { hasText: title }).waitFor();
  }
  await lead.getByRole('checkbox', { name: 'Measure the wall' }).check();
  await expect.poll(() => sql(`SELECT json_agg("DoneDate" IS NOT NULL ORDER BY i."Position") FROM "TaskCheckItems" i JOIN "TaskChecklists" USING ("ChecklistId") WHERE "TaskId" = ${sign}`)).toEqual([true, false]);
}, 60_000);

test('5. somebody is named in a comment', async () => {
  await at(lead, sign, 'comments');
  await lead.locator('.task-composer [contenteditable="true"]').click();
  await lead.keyboard.type('Is Friday fine for you @Story P');
  await lead.getByRole('option', { name: 'Story Partner' }).waitFor();
  await lead.keyboard.press('Enter');
  await lead.keyboard.press('Control+Enter');
  await lead.locator('[data-comment]', { hasText: '@Story Partner' }).waitFor();
  expect(sql(`SELECT json_agg(m."UserId") FROM "TaskCommentMentions" m JOIN "TaskComments" c USING ("CommentId") WHERE c."TaskId" = ${sign}`)).toEqual([userId(PARTNER)]);
}, 60_000);

test('6. a picture is attached', async () => {
  await at(lead, sign, 'files');
  await lead.locator('input[type=file]').setInputFiles({ name: 'wall.png', mimeType: 'image/png', buffer: PNG });
  await lead.locator('[data-file]', { hasText: 'wall.png' }).waitFor();
  /* The other member opens the same bytes. */
  const file = sql<number>(`SELECT "FileId" FROM "TaskFiles" WHERE "TaskId" = ${sign}`);
  expect(await partner.evaluate(async address => { const answer = await fetch(address); return [answer.status, (await answer.arrayBuffer()).byteLength]; }, `/tasks/files/${file}`)).toEqual([200, PNG.length]);
}, 60_000);

test('7. it moves to the next column of the board', async () => {
  await lead.goto(`/tasks/board?project=${project}`);
  const card = lead.locator(`.lz-kanban [data-card="${sign}"]`);
  await card.waitFor();
  await settled(lead);
  const active = sql<number>(`SELECT "StatusId" FROM "TaskStatuses" JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."IsDefault" AND "Category" = 'active' LIMIT 1`);
  await drag(lead, card.locator('.lz-kanban-title'), lead.locator(`[data-cell][data-column="${active}"]`));
  await expect.poll(() => field(sign, 'State'), { timeout: 10_000 }).toBe('active');
}, 60_000);

test('8. it is moved to another day', async () => {
  const task = await call<{ Entity: { Version: number } }>(partner, 'Tasks/Task/Retrieve', { TaskId: sign });
  await call(partner, 'Tasks/Task/Update', { TaskId: sign, Version: task.Entity.Version, Entity: { DueDate: on(10) } });
  await lead.goto(`/tasks/calendar?who=all&project=${project}`);
  await lead.locator('.lz-events:not([aria-busy])').waitFor();
  await drag(lead, lead.locator(`[data-event="${sign}"]`), lead.locator(`[data-day="${on(15)}"]`));
  await expect.poll(() => field(sign, 'DueDate'), { timeout: 10_000 }).toBe(on(15));
}, 60_000);

test('9. another task waits for it', async () => {
  lights = await addTask(lead, { Title: 'Connect the lights of the sign', ProjectId: project });
  await at(lead, lights, 'dependencies');
  await lead.getByRole('button', { name: 'Add a task that comes first' }).click();
  await dialog(lead).getByRole('searchbox').fill('Hang the shop sign');
  await dialog(lead).locator('tbody tr', { hasText: 'Hang the shop sign' }).first().click();
  await dialog(lead).locator('button[type="submit"]').click();
  await lead.locator('.task-records li', { hasText: 'Hang the shop sign' }).waitFor();
  await lead.getByText('This task cannot start yet').waitFor();
}, 60_000);

test('10. a circle of waiting tasks is refused', async () => {
  /* The sign, then the lights, then the look at both. */
  const look = await addTask(lead, { Title: 'Look at the finished front', ProjectId: project });
  await call(lead, 'Tasks/Dependency/Add', { TaskId: look, BeforeId: lights, Kind: 'fs' });
  await at(lead, sign, 'dependencies');
  await lead.getByRole('button', { name: 'Add a task that comes first' }).click();
  /* One that is linked directly cannot even be chosen. */
  await dialog(lead).getByRole('searchbox').fill('Connect the lights');
  await dialog(lead).locator('tbody tr', { hasText: 'Connect the lights' }).getByText('Already linked').waitFor();
  /* One further away can, and the server says no. */
  await dialog(lead).getByRole('searchbox').fill('Look at the finished front');
  await dialog(lead).locator('tbody tr', { hasText: 'Look at the finished front' }).first().click();
  await dialog(lead).locator('button[type="submit"]').click();
  await lead.getByText('This link would make tasks wait for each other in a circle.').first().waitFor();
  expect(sql(`SELECT json_agg(json_build_array("BeforeId", "TaskId") ORDER BY "DependencyId") FROM "TaskDependencies" WHERE "TaskId" IN (${sign}, ${lights}, ${look})`)).toEqual([[sign, lights], [lights, look]]);
}, 60_000);

test('11. a timer is started and stopped', async () => {
  await at(partner, sign, 'time');
  await partner.getByRole('button', { name: 'Start timer' }).click();
  await partner.locator('[data-timer="running"]').waitFor();
  /* As if the partner had worked for an hour. */
  sql(`WITH moved AS (UPDATE "TaskTimers" SET "RunningSince" = "RunningSince" - interval '1 hour' WHERE "UserId" = ${userId(PARTNER)} RETURNING 1) SELECT count(*) FROM moved`);
  await partner.reload();
  await partner.getByRole('button', { name: 'Stop and record' }).click();
  await dialog(partner).getByLabel('What was done').fill('Drilled the holes');
  await dialog(partner).getByRole('button', { name: 'Record', exact: true }).click();
  await partner.locator('[data-entry]', { hasText: 'Drilled the holes' }).getByText('1:00').waitFor();
}, 60_000);

test('12. a task that repeats makes the next one', async () => {
  const weekly = await addTask(lead, { Title: 'Clean the sign', ProjectId: project, DueDate: on(5) });
  await at(lead, weekly, 'recurrence');
  await lead.getByRole('button', { name: 'Repeat this task' }).click();
  await dialog(lead).locator('.task-days li').first().waitFor();
  await dialog(lead).getByRole('button', { name: 'Save' }).click();
  const next = lead.locator('.task-checklist', { hasText: 'Next dates' }).locator('li').first();
  await next.waitFor();
  await next.getByRole('button', { name: /^Create the task of/ }).click();
  await expect.poll(() => sql<number>(`SELECT count(*) FROM "Tasks" WHERE "ProjectId" = ${project} AND "Title" = 'Clean the sign'`), { timeout: 10_000 }).toBe(2);
}, 60_000);

/* Whoever does the work asks, and the owner of the project decides: nobody approves their own work. */
const ask = async (note: string) => {
  await at(partner, sign, 'approvals');
  await partner.getByRole('button', { name: 'Ask for approval' }).click();
  await dialog(partner).getByLabel('Who approves').fill('Story');
  expect(await partner.getByRole('option', { name: /^Story/ }).allTextContents()).toEqual(['Story Lead']);
  await partner.getByRole('option', { name: 'Story Lead' }).click();
  await partner.keyboard.press('Escape');
  await dialog(partner).getByLabel('What is to be approved').fill(note);
  await dialog(partner).getByRole('button', { name: 'Send request' }).click();
  await partner.locator('[data-approval]', { hasText: note }).waitFor();
};
const decide = async (choice: 'Approve' | 'Reject', reason?: string) => {
  await lead.goto('/approvals');
  const waiting = lead.locator('[data-approval]', { hasText: 'Hang the shop sign' });
  await waiting.getByRole('button').click();
  await dialog(lead).getByRole('radio', { name: choice }).check();
  if (reason) await dialog(lead).getByLabel('Reason').fill(reason);
  await dialog(lead).getByRole('button', { name: 'Save decision' }).click();
  await expect.poll(() => waiting.count(), { timeout: 10_000 }).toBe(0);
};
const answers = () => sql<string[]>(`SELECT json_agg("State" ORDER BY "ApprovalId") FROM "Approvals" WHERE "Subject" = 'task' AND "SubjectId" = ${sign}`);

test('13. approval is asked for', async () => {
  await ask('The color of the sign');
  expect(answers()).toEqual(['waiting']);
}, 60_000);

test('14. it is refused with a reason and asked for again', async () => {
  await decide('Reject', 'Too bright for this street');
  await at(partner, sign, 'approvals');
  await partner.reload();
  await partner.getByText('Too bright for this street').waitFor();
  await ask('A darker color');
  expect(answers()).toEqual(['rejected', 'waiting']);
}, 60_000);

test('15. it is approved, and the task is completed', async () => {
  await decide('Approve');
  expect(answers()).toEqual(['rejected', 'approved']);
  const ladder = taskOf('Rent a ladder');
  await at(lead, ladder, 'overview');
  await lead.locator('#task-StatusId').selectOption({ label: 'Completed' });
  await lead.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => field(ladder, 'State'), { timeout: 10_000 }).toBe('done');
  await at(lead, sign, 'overview');
  await lead.reload();
  await lead.locator('#task-StatusId').selectOption({ label: 'Completed' });
  await lead.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => field(sign, 'State'), { timeout: 10_000 }).toBe('done');
  /* What waited for it can begin. */
  await at(lead, lights, 'dependencies');
  await lead.locator('.task-records li', { hasText: 'Hang the shop sign' }).getByText('Completed').waitFor();
  expect(await lead.getByText('This task cannot start yet').count()).toBe(0);
}, 90_000);

const linkTo = async (address: string, record: string) => {
  await lead.goto(address);
  const part = lead.locator('.record-tasks');
  await part.getByRole('button', { name: 'Link an existing task' }).click();
  await dialog(lead).getByRole('combobox').fill(`T-${lights}`);
  await lead.getByRole('option', { name: /Connect the lights/ }).click();
  await dialog(lead).getByRole('button', { name: 'Link', exact: true }).click();
  await part.locator(`[data-task="${lights}"]`).waitFor();
  /* And from the task back to the record. */
  await at(lead, lights, 'records');
  await lead.locator(`.task-records a[href$="${record}"]`).waitFor();
};
/* Not the first ones, which other files open at the same time. */
test('16. a task is linked to a product', async () => {
  const product = sql<number>('SELECT "ProductId" FROM "Products" ORDER BY 1 OFFSET 7 LIMIT 1');
  await linkTo(`/products/${product}`, `/products/${product}`);
}, 60_000);
test('17. the same task is linked to an order', async () => {
  const order = sql<number>('SELECT "OrderId" FROM "Orders" ORDER BY 1 OFFSET 7 LIMIT 1');
  await linkTo(`/orders/${order}`, `/orders/${order}`);
  expect(sql(`SELECT json_agg("RecordType" ORDER BY "RecordType") FROM "TaskRecords" WHERE "TaskId" = ${lights}`)).toEqual(['Sales.Order', 'Sales.Product']);
}, 60_000);

test('18. the dashboard counts what is there', async () => {
  await call(lead, 'Dashboard/SaveBoard', { Parts: [{ Key: 'tasksProject', Size: 2 }, { Key: 'tasksDone', Size: 2 }] });
  await lead.goto('/dashboard');
  const group = lead.locator(`[data-part=tasksProject] [data-group="${project}"]`);
  await lead.locator('[data-part=tasksProject] [data-group]').first().waitFor();
  if (!await group.count()) await lead.locator('[data-part=tasksProject]').getByRole('button', { name: /^Show all/ }).click();
  const isOpen = sql<number>(`SELECT count(*) FROM "Tasks" WHERE "ProjectId" = ${project} AND "State" NOT IN ('done', 'cancelled')`);
  expect(isOpen).toBe(4);
  expect(await group.locator('meter').evaluate((one: HTMLMeterElement) => one.value)).toBe(isOpen);
  await lead.locator('[data-part=tasksDone]').getByRole('link', { name: 'Hang the shop sign' }).waitFor();
}, 60_000);

test('19. a task goes into the archive and comes back', async () => {
  const choose = async (name: string) => { await lead.getByRole('button', { name: 'More actions', exact: true }).click(); await lead.getByRole('menuitem', { name, exact: true }).click(); };
  await at(lead, sign, 'overview');
  await choose('Archive');
  if (await dialog(lead).count()) await dialog(lead).getByRole('button', { name: 'Archive', exact: true }).click();
  await lead.getByText('This task is archived.').waitFor();
  await lead.goto(`/tasks/archive?project=${project}`);
  await lead.getByRole('link', { name: 'Hang the shop sign' }).waitFor();
  await at(lead, sign, 'overview');
  await choose('Restore from archive');
  await expect.poll(() => field(sign, 'ArchivedDate'), { timeout: 10_000 }).toBeNull();
}, 60_000);

test('20. a private task stays unknown to everybody else', async () => {
  const secret = await addTask(lead, { Title: 'Surprise for the partner', ProjectId: project, Visibility: 'private' });
  await call(lead, 'Tasks/Task/Retrieve', { TaskId: secret });
  expect(await refused(partner, 'Tasks/Task/Retrieve', { TaskId: secret })).toBe('EntityNotFound');
  const found = await call<{ Entities: { TaskId: number }[] }>(partner, 'Tasks/Task/List', { EqualityFilter: { ProjectId: project }, Take: 100 });
  expect(found.Entities.length).toBeGreaterThan(3);
  expect(found.Entities.map(one => one.TaskId)).not.toContain(secret);
  await partner.goto(`/tasks/projects/${project}?tab=tasks`);
  await partner.locator(`[data-task="${lights}"]`).waitFor();
  expect(await partner.locator('body').textContent()).not.toContain('Surprise');
  await partner.goto(`/tasks/${secret}`);
  expect(await partner.locator('body').textContent()).not.toContain('Surprise');
}, 60_000);

test('21. what somebody may not do is refused by the server', async () => {
  const viewer = watched(await open(browser, 'demo-viewer', '/'));
  const { Entity: { Version } } = await call<{ Entity: { Version: number } }>(lead, 'Tasks/Task/Retrieve', { TaskId: lights });
  for (const [service, request] of [
    ['Tasks/Task/Retrieve', { TaskId: lights }], ['Tasks/Task/Update', { TaskId: lights, Version, Entity: { Title: 'Taken over' } }],
    ['Tasks/Project/Archive', { ProjectId: project }], ['Tasks/Comment/List', { TaskId: lights }], ['Tasks/File/List', { TaskId: sign }], ['Tasks/File/OfProject', { ProjectId: project }],
  ] as const) expect([service, await refused(viewer, service, request)]).toEqual([service, expect.stringMatching(/^(AccessDenied|EntityNotFound)$/)]);
  /* A service for many tasks at once answers for each of them. */
  const { Failed } = await call<{ Failed: { TaskId: number }[] }>(viewer, 'Tasks/Task/Archive', { TaskIds: [lights] });
  expect(Failed.map(one => one.TaskId)).toEqual([lights]);
  expect([field(lights, 'Title'), field(lights, 'ArchivedDate')]).toEqual(['Connect the lights of the sign', null]);
  await viewer.context().close();
}, 60_000);

test('22. the notices arrived, and lead to the task', async () => {
  await partner.goto('/account/notices');
  const notices = partner.locator('main, .host-main').first();
  await expect.poll(async () => { await partner.reload(); return await notices.textContent(); }, { timeout: 30_000, interval: 1000 }).toContain('Hang the shop sign');
  const kinds = sql<string[]>(`SELECT json_agg(DISTINCT "Kind") FROM "Notices" WHERE "UserId" = ${userId(PARTNER)}`);
  expect(kinds.join(' ')).toMatch(/assign/i);
  expect(kinds.join(' ')).toMatch(/mention/i);
  /* Nobody is told about what they did themselves. */
  expect(sql<number>(`SELECT count(*) FROM "Notices" WHERE "UserId" = ${userId(LEAD)} AND "Kind" ~* 'mention'`)).toBe(0);
}, 60_000);

test('23. two people change a task at once, and nothing gets lost', async () => {
  await at(lead, lights, 'overview');
  await lead.reload();
  await lead.locator('#task-Title').fill('Connect all lights');
  const { Entity: { Version } } = await call<{ Entity: { Version: number } }>(partner, 'Tasks/Task/Retrieve', { TaskId: lights });
  await call(partner, 'Tasks/Task/Update', { TaskId: lights, Version, Entity: { Title: 'Connect two lights', Priority: 'high' } });
  await lead.getByRole('button', { name: 'Save', exact: true }).click();
  await lead.getByText(/^You both changed: Title/).waitFor();
  expect(field(lights, 'Title')).toBe('Connect two lights');
  await lead.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => field(lights, 'Title'), { timeout: 10_000 }).toBe('Connect all lights');
  expect(field(lights, 'Priority')).toBe('high');
}, 60_000);

test('24. rules that start each other come to an end', async () => {
  const rule = (Name: string, Trigger: string, Actions: object[]) => call<{ RuleId: number }>(lead, 'Tasks/Rule/Save', {
    RequestId: crypto.randomUUID(), Rule: { Name, Trigger, Conditions: [{ Field: 'project', Values: [String(project)] }], Actions, IsOn: true },
  });
  const rules = [
    (await rule('Story: priority starts the work', 'priority', [{ Kind: 'status', State: 'active' }, { Kind: 'status', State: 'review' }])).RuleId,
    (await rule('Story: work changes the priority', 'status', [{ Kind: 'priority', Priority: 'high' }, { Kind: 'priority', Priority: 'low' }])).RuleId,
  ];
  const task = await addTask(lead, { Title: 'Round and round', ProjectId: project });
  const { Entity: { Version } } = await call<{ Entity: { Version: number } }>(lead, 'Tasks/Task/Retrieve', { TaskId: task });
  await call(lead, 'Tasks/Task/Update', { TaskId: task, Version, Entity: { Priority: 'urgent' } });
  const runs = () => sql<string[]>(`SELECT coalesce(json_agg("State" ORDER BY "RunId"), '[]') FROM "TaskRuleRuns" WHERE "RuleId" IN (${rules.join()}) AND "TaskId" = ${task}`);
  await expect.poll(async () => {
    await call(lead, 'Jobs/Run', { Key: 'task-rules' }).catch(() => { /* It is running already. */ });
    return runs();
  }, { timeout: 40_000 }).toEqual(['done', 'done', 'done', 'skipped', 'skipped', 'skipped', 'skipped']);
  for (const RuleId of rules) await call(lead, 'Tasks/Rule/Switch', { RuleId, IsOn: false });
}, 90_000);

test('25. nothing of it came from anywhere but Lozema itself', async () => {
  /* No page asked another server for anything, no module was installed beside the Core, and no page threw an error. */
  await wide(lead);
  expect([...hosts]).toEqual([new URL(inject('app').url).host]);
  expect(sql<number>(`SELECT count(*) FROM "TaskRecords" WHERE "RecordType" NOT LIKE 'Sales.%' AND "TaskId" IN (SELECT "TaskId" FROM "Tasks" WHERE "ProjectId" = ${project})`)).toBe(0);
  expect([...errors, ...partnerErrors]).toEqual([]);
});
