import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { isChromium, launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { reachable } from './reach.ts';
import { filledProject } from './taskData.ts';
import { userId } from './tasks.ts';

/* TM-19.3: the other pages of the tasks, with the same demands as the list and the board in `tasks-reach.test.ts`, in Arabic and in
   a shorter round, see `reach.ts`. With `REACH=all` in both languages and in full. */
const LANGUAGES = process.env['REACH'] === 'all' ? ['ar', 'en'] as const : ['ar'] as const;
const PAGES: readonly (readonly [string, (project: number, task: number) => string])[] = [
  ['overview', () => '/tasks'], ['mine', () => '/tasks/mine'], ['timeline', project => `/tasks/timeline?project=${project}`], ['calendar', () => '/tasks/calendar'],
  ['workload', () => '/tasks/workload'], ['time', () => '/tasks/time'], ['reports', () => '/tasks/reports'], ['project', project => `/tasks/projects/${project}`], ['task', (_, task) => `/tasks/${task}`], ['settings', () => '/tasks/settings'],
];

let browser: Browser;
let project: number, task: number;
beforeAll(async () => {
  browser = await launch();
  project = await filledProject(browser, 'REACHTWO', 2);
  task = sql<number>(`SELECT min("TaskId") FROM "Tasks" WHERE "ProjectId" = ${project}`);
  /* Hours, a team to plan for and work of one's own, so that no page stands empty. */
  for (const name of ['app-ar', 'app-en'] as const) {
    const page = await open(browser, name, '/tasks');
    const [me, today] = [userId(name), new Date().toISOString().slice(0, 10)];
    await call(page, 'Tasks/Team/Save', { Entity: { ArabicName: `فريق ${name}`, EnglishName: `Team ${name}`, Members: [{ UserId: me, IsLead: true }] } });
    const own = await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: `تجهيز العرض ${name}`, AssigneeId: me, Visibility: 'company', StartDate: today, DueDate: today, EstimatedMinutes: 240 } });
    /* A long name, which the list of days on a phone once cut off. */
    await call(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: 'مراجعة عرض السعر الجديد مع المورد قبل اعتماده وإرساله إلى الإدارة المالية', AssigneeId: me, DueDate: today } });
    await call(page, 'Tasks/Time/Create', { RequestId: crypto.randomUUID(), TimeZone: 'Asia/Riyadh', Entity: { TaskId: own.TaskId, Day: today, Minutes: 90 } });
    await page.context().close();
  }
}, 60_000);
afterAll(async () => { await browser?.close(); });

describe.runIf(isChromium).each(LANGUAGES)('%s', lang => {
  test.each(PAGES)('%s', async (name, addressOf) => { await reachable(browser, lang, name, addressOf(project, task), { leastStops: 5, isShort: true }); }, 240_000);
});
