/* TM-19: the speed of the task management with many tasks. See docs/tasks/performance.md.

     node tests/performance/tasks/tasks.mjs fill 100000       makes the database lozema_perf_100000 with that many invented tasks
     node tests/performance/tasks/tasks.mjs measure 100000    asks a published application on it, and compares with the budgets
     node tests/performance/tasks/tasks.mjs drop 100000

   LOZEMA_TEST_DATABASE names the server, as for the tests of the application. Only a PostgreSQL on this machine is accepted, and only databases
   that this program made, so it can reach neither staging nor production. */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { TASK_PARTS, taskQuestion } from '../../../examples/Lozema.Admin/Modules/Tasks/Reports/dashboardParts.ts';

const HERE = import.meta.dirname;
const ROOT = path.resolve(HERE, '../../..');
const APP = process.env.LOZEMA_APP ?? path.join(ROOT, 'artifacts/staging');
const SIZES = [10_000, 100_000, 500_000, 1_000_000];
const PASSWORD = 'Perf-invented-people-7';
/* The person with ordinary rights is `demo-editor`: 50 projects and 10 teams, see fill.sql. */
const PEOPLE = { admin: 'perf-admin', person: 'demo-editor' };
const ROUNDS = Number(process.env.ROUNDS ?? 20);
const AT_ONCE = 4;

const [action, given] = process.argv.slice(2);
const size = Number(given);
if (!['fill', 'measure', 'drop'].includes(action) || !SIZES.includes(size)) fail(`fill, measure or drop, and one of ${SIZES.join(', ')}`);
const parts = Object.fromEntries((process.env.LOZEMA_TEST_DATABASE ?? '').split(';').filter(Boolean).map(p => p.split(/=(.*)/s).map(x => x.trim())));
if (!['localhost', '127.0.0.1', '::1'].includes(parts.Host)) fail('LOZEMA_TEST_DATABASE has to name a PostgreSQL on this machine');
const name = `lozema_perf_${size}`;

const share = (times, part) => times.toSorted((a, b) => a - b)[Math.ceil(times.length * part) - 1];

function fail(text) {
  console.error(text);
  process.exit(1);
}
function psql(database, ...args) {
  const r = spawnSync('psql', ['-XAtq', '-v', 'ON_ERROR_STOP=1', '-h', parts.Host, '-p', parts.Port ?? '5432', '-U', parts.Username, '-d', database, ...args], { env: { ...process.env, PGPASSWORD: parts.Password }, encoding: 'utf8' });
  if (r.status !== 0) fail(`psql: ${r.error?.message ?? r.stderr}`);
  return r.stdout.trim();
}
const env = {
  ...process.env, ASPNETCORE_ENVIRONMENT: 'Staging', ASPNETCORE_HTTPS_PORT: '443', Lozema_UseForwardedHeaders: 'true', Lozema_AccountRateLimit__Enabled: 'false', Lozema_Database__AllowDemoData: 'true',
  Lozema_AdminPassword: PASSWORD, Lozema_DemoPassword: PASSWORD, Logging__LogLevel__Default: 'Warning',
  Lozema_Data__Default__ConnectionString: `Host=${parts.Host};Port=${parts.Port ?? '5432'};Database=${name};Username=${parts.Username};Password=${parts.Password}`,
};
const program = path.join(APP, 'Lozema.Admin');
const home = parts.Database ?? 'postgres';

function fill() {
  psql(home, '-c', `CREATE DATABASE ${name}`);
  for (const args of [['migrate'], ['create-admin', PEOPLE.admin], ['demo-data']]) {
    const r = spawnSync(program, args, { cwd: APP, env, encoding: 'utf8' });
    if (r.status !== 0) fail(`${args[0]}: ${r.stderr}${r.stdout}`);
  }
  const from = performance.now();
  psql(name, '-v', `tasks=${size}`, '-f', path.join(HERE, 'fill.sql'));
  console.log(`${name}: ${psql(name, '-c', 'SELECT count(*) FROM "Tasks"')} tasks in ${Math.round((performance.now() - from) / 1000)} s, ${psql(name, '-c', `SELECT pg_size_pretty(pg_database_size('${name}'))`)}`);
}

/** What the pages ask, each with the budget for 95 of 100 requests in milliseconds: up to 100,000 tasks, and above. */
function requests(some, reports) {
  const zone = { TimeZone: 'Asia/Riyadh' };
  const To = new Date().toISOString().slice(0, 10), year = { From: new Date(Date.parse(To) - 364 * 86_400_000).toISOString().slice(0, 10), To };
  const list = (what, request) => ({ what: `List: ${what}`, service: 'Tasks/Task/List', budget: [100, 300], request: { Take: 50, ...zone, ...request } });
  const search = (what, Query) => ({ what: `Search: ${what}`, service: 'Tasks/Task/List', budget: [200, 500], request: { Take: 50, ...zone, Filter: { Query } } });
  const board = (what, request) => ({ what: `Board: ${what}`, service: 'Tasks/Board/Read', budget: [250, 500], request: { FinishedDays: 14, ...zone, ...request } });
  const groups = (By, request) => ({ what: `Groups: ${By}`, service: 'Tasks/View/Groups', budget: [250, 500], request: { By, Take: 50, Filter: { Open: true }, ...zone, ...request } });
  return [
    list('as it opens', { Filter: { Open: true } }),
    ...['Title', 'DueDate', 'Priority DESC', 'StatusId', 'AssigneeName', 'ProjectName', 'LastChanged DESC', 'TaskId'].map(Sort => list(`by ${Sort}`, { Sort: [Sort] })),
    list('by three columns', { Sort: ['Priority DESC', 'DueDate', 'Title'], Filter: { Open: true } }),
    list('page 20', { Filter: { Open: true }, Skip: 950 }),
    list('mine', { Filter: { Scope: 'assigned', Open: true } }),
    list('overdue', { Filter: { Due: 'overdue' } }),
    list('one project', { EqualityFilter: { ProjectId: some.project } }),
    list('archive', { Filter: { Archived: true } }),
    list('subtasks of one', { EqualityFilter: { ParentId: some.parent } }),
    search('two words', 'عقد المورد'), search('a rare word', '4321'), search('two letters', 'عق'), search('a number', `T-${some.task}`), search('nothing', 'لا يوجد هنا'),
    search('conditions', 'status:open priority:high assignee:me'), search('conditions and a word', 'status:open due:overdue عقد'), search('a tag', 'الوسم:"عقد 2"'), search('with subtasks', 'has:subtasks status:open'),
    ...['status', 'assignee', 'project', 'priority', 'due', 'team', 'milestone', 'tag'].map(by => groups(by)),
    board('one project', { ProjectId: some.project }), board('everything', {}), board('lanes of people', { ProjectId: some.project, Lanes: 'assignee' }), board('by person', { Columns: 'assignee', ProjectId: some.project }),
    board('everything, lanes of priorities', { Lanes: 'priority' }), board('everything, lanes of people', { Lanes: 'assignee' }),
    { what: 'Counts of my tasks', service: 'Tasks/Task/Count', budget: [100, 300], request: zone },
    /* The questions of the dashboard are the page's own, for its longest period. */
    ...Object.keys(TASK_PARTS).map(part => ({ what: `Dashboard: ${part}`, budget: [250, 1000], ...taskQuestion(part, 365, zone.TimeZone) })),
    /* Every report as it opens and in its second grouping, over the last year. */
    ...reports.flatMap(({ Key, By, NeedsProject }) => By.slice(0, 2).map(({ Key: by }) => ({
      what: `Report: ${Key} by ${by}`, service: 'Tasks/Report/Read', budget: [1000, 3000], request: { ...zone, Filter: { Report: { Key, By: by, ...year } }, ...(NeedsProject && { EqualityFilter: { ProjectId: some.large } }) },
    }))),
    { what: 'Timeline: 500 rows', service: 'Tasks/Timeline/Read', budget: [300, 500], request: { ProjectId: some.large, Skip: 0, Take: 500, ...zone } },
    { what: 'Timeline: critical path', service: 'Tasks/Timeline/Critical', budget: [300, 500], request: { ProjectId: some.large } },
    { what: 'One task', service: 'Tasks/Task/Retrieve', budget: [100, 100], request: { TaskId: some.own } },
  ];
}
/** Changes, on tasks that the person made a moment before. */
const CHANGES = [
  { what: 'Create', budget: [100, 150] }, { what: 'Change', budget: [100, 150] }, { what: 'Move', budget: [100, 150] }, { what: '200 at once', budget: [2000, 3000], rounds: 5 },
];

async function signIn(url, username) {
  const headers = { 'x-forwarded-proto': 'https' };
  const jar = new Map();
  const keep = answer => { for (const line of answer.headers.getSetCookie()) { const [, key, value] = /^([^=]+)=([^;]*)/.exec(line); jar.set(key, value); } };
  const cookie = () => [...jar].map(pair => pair.join('=')).join('; ');
  const tokenOf = html => /name="__RequestVerificationToken"[^>]*value="([^"]+)"/.exec(html)[1];
  const page = await fetch(`${url}/account/sign-in`, { headers });
  keep(page);
  const form = new URLSearchParams({ Username: username, Password: PASSWORD, __RequestVerificationToken: tokenOf(await page.text()) });
  const answer = await fetch(`${url}/account/sign-in`, { method: 'POST', redirect: 'manual', headers: { ...headers, cookie: cookie() }, body: form });
  keep(answer);
  if (answer.status !== 302) fail(`${username} could not sign in: ${answer.status}`);
  const first = await fetch(`${url}/account/profile`, { headers: { ...headers, cookie: cookie() } });
  keep(first);
  const token = tokenOf(await first.text());
  return async (service, request) => {
    const from = performance.now();
    const reply = await fetch(`${url}/Services/${service}`, { method: 'POST', body: JSON.stringify(request), headers: { ...headers, cookie: cookie(), 'content-type': 'application/json', 'x-csrf-token': token } });
    const text = await reply.text();
    const time = performance.now() - from;
    if (reply.status !== 200) fail(`${service} ${JSON.stringify(request)}: ${reply.status} ${text}`);
    return { time, answer: JSON.parse(text) };
  };
}

async function measure() {
  /* The application does not start on a database of an older version. */
  const migrated = spawnSync(program, ['migrate'], { cwd: APP, env, encoding: 'utf8' });
  if (migrated.status !== 0) fail(`migrate: ${migrated.stderr}${migrated.stdout}`);
  const port = await new Promise(resolve => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port: free } = s.address(); s.close(() => { resolve(free); }); }); });
  const url = `http://127.0.0.1:${port}`;
  const app = spawn(program, [], { cwd: APP, env: { ...env, ASPNETCORE_URLS: url }, stdio: ['ignore', 'ignore', 'inherit'] });
  const lines = [];
  try {
    for (let i = 0; ; i++) {
      if (i === 200 || app.exitCode !== null) fail('The application does not answer');
      if (await fetch(`${url}/health/ready`, { headers: { 'x-forwarded-proto': 'https' } }).then(r => r.ok, () => false)) break;
      await new Promise(r => { setTimeout(r, 200); });
    }
    for (const [role, username] of Object.entries(PEOPLE)) {
      const ask = await signIn(url, username);
      const some = JSON.parse(psql(name, '-c', `SELECT json_build_object('project', (SELECT min("ProjectId") + 1 FROM "Projects"), 'large', (SELECT min("ProjectId") + 2 FROM "Projects"), 'task', ${1000 + size / 2}, 'parent', (SELECT "ParentId" FROM "Tasks" WHERE "ParentId" IS NOT NULL ORDER BY "TaskId" DESC LIMIT 1),
        'own', (SELECT max("TaskId") FROM "Tasks" JOIN "Users" ON "UserId" = "OwnerId" WHERE "Username" = 'demo-editor' AND "Visibility" = 'company'))`));
      const say = (what, budget, first, times, rows, together) => {
        const most = budget[size > 100_000 ? 1 : 0];
        const [half, most95, most99] = [0.5, 0.95, 0.99].map(part => share(times, part));
        const isGood = half <= most / 2 && most95 <= most && most99 <= most * 2;
        lines.push({ role, what, first, half, most95, most99, budget: most, isGood, rows, together });
      };
      const all = requests(some, (await ask('Tasks/Report/List', {})).answer.Reports);
      const wanted = process.env.ONLY ? all.filter(one => new RegExp(process.env.ONLY).test(one.what)) : all;
      for (const { what, service, budget, request } of wanted) {
        const { time: first, answer } = await ask(service, request);
        const times = [], together = [];
        while (times.length < ROUNDS) times.push((await ask(service, request)).time);
        while (together.length < ROUNDS) together.push(...(await Promise.all(Array.from({ length: AT_ONCE }, () => ask(service, request)))).map(one => one.time));
        say(what, budget, first, times, answer.TotalCount ?? (answer.Entities ?? answer.Groups ?? answer.Tasks ?? answer.Found?.Rows)?.length ?? '', share(together, 0.95));
      }
      if (process.env.ONLY && !CHANGES.some(one => one.what === process.env.ONLY)) continue;
      const made = [];
      const doing = {
        Create: async () => { const r = await ask('Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: `قياس ${made.length}`, ProjectId: some.project } }); made.push(r.answer.TaskId); return r.time; },
        Change: async at => (await ask('Tasks/Task/Update', { TaskId: made[at], Version: 1, Entity: { Priority: 'high', DueDate: '2027-01-05' } })).time,
        Move: async at => (await ask('Tasks/Task/Move', { Move: { TaskId: made[at], AfterId: made.at(-1 - at % 5) === made[at] ? made[0] : made.at(-1 - at % 5) } })).time,
        '200 at once': async at => (await ask('Tasks/Task/UpdateMany', { TaskIds: made.slice(-200), Entity: { Priority: ['low', 'high'][at % 2] } })).time,
      };
      for (const { what, budget, rounds } of CHANGES.filter(one => !process.env.ONLY || one.what === process.env.ONLY)) {
        if (what === '200 at once') while (made.length < 200) await doing.Create();
        const times = [];
        for (let at = 0; at < (rounds ?? ROUNDS) + 1; at++) times.push(await doing[what](at));
        say(what, budget, times[0], times.slice(1), '');
      }
    }
  } finally {
    app.kill('SIGTERM');
  }
  const pg = psql(name, '-c', "SELECT split_part(version(), ' ', 2) || ', shared_buffers ' || current_setting('shared_buffers') || ', work_mem ' || current_setting('work_mem') || ', jit ' || current_setting('jit')");
  const ms = value => value.toFixed(0);
  const text = [
    `### ${size.toLocaleString('en')} tasks`, '',
    `${new Date().toISOString().slice(0, 10)}, ${os.cpus()[0].model}, ${os.cpus().length} cores, ${Math.round(os.totalmem() / 2 ** 30)} GB, PostgreSQL ${pg}. Database ${psql(name, '-c', `SELECT pg_size_pretty(pg_database_size('${name}'))`)}. Application and database on the same machine, ${ROUNDS} requests for each line, one after the other, and once more ${AT_ONCE} at a time. Milliseconds from the request to the last byte.`, '',
    `| Who | Request | Rows | First | 50% | 95% | 99% | Budget | | 95% of ${AT_ONCE} at a time |`, '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...lines.map(l => `| ${l.role} | ${l.what} | ${l.rows} | ${ms(l.first)} | ${ms(l.half)} | ${ms(l.most95)} | ${ms(l.most99)} | ${l.budget} | ${l.isGood ? 'kept' : '**missed**'} | ${l.together ? ms(l.together) : ''} |`), '',
  ].join('\n');
  const file = path.join(ROOT, `artifacts/performance/tasks-${size}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!process.env.ONLY) fs.writeFileSync(file, text);
  console.log(process.env.ALL ? text : lines.filter(l => !l.isGood).map(l => `${l.role.padEnd(7)}${l.what.padEnd(38)} rows ${String(l.rows).padEnd(8)} first ${ms(l.first)} 50% ${ms(l.half)} 95% ${ms(l.most95)} 99% ${ms(l.most99)} budget ${l.budget} together ${l.together ? ms(l.together) : ''}`).join('\n'));
  const missed = lines.filter(line => !line.isGood).length;
  console.log(`${lines.length - missed} of ${lines.length} within their budgets`);
  process.exitCode = missed > 0 ? 1 : 0;
}

if (action === 'drop') psql(home, '-c', `DROP DATABASE IF EXISTS ${name}`);
else if (action === 'fill') fill();
else await measure();
