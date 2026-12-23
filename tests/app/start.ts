import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { ROOT } from '../lib/source-files.mjs';

/** What every test of the application gets from `inject('app')`. */
export interface RunningApp {
  url: string;
  password: string;
  /** Where the database is, for `sql` in `app.ts`. */
  database: { host: string; port: string; user: string; password: string; name: string };
}
declare module 'vitest' {
  interface ProvidedContext { app: RunningApp }
}

const freePort = () => new Promise<number>(resolve => {
  const s = net.createServer().listen(0, '127.0.0.1', () => {
    const { port } = s.address() as net.AddressInfo;
    s.close(() => resolve(port));
  });
});

/* Runs once before all tests: the published application, a new database, the invented data, and two administrators, because the
   language stays with the person. The database is removed at the end. */
export default async function start(project: TestProject) {
  const folder = path.resolve(process.env['LOZEMA_APP'] ?? path.join(ROOT, 'artifacts/staging'));
  const given = process.env['LOZEMA_TEST_DATABASE'];
  if (!given) throw new Error('LOZEMA_TEST_DATABASE is missing, see docs/development/README.md');
  if (!fs.existsSync(path.join(folder, 'Lozema.Admin'))) throw new Error(`${folder} holds no published application. Run: dotnet publish examples/Lozema.Admin -c Release -o artifacts/staging`);
  const parts = Object.fromEntries(given.split(';').filter(Boolean).map(p => p.split(/=(.*)/s).map(x => x.trim())));
  const database = { host: parts['Host'] ?? 'localhost', port: parts['Port'] ?? '5432', user: parts['Username'] ?? '', password: parts['Password'] ?? '', name: `lozema_app_${crypto.randomBytes(6).toString('hex')}` };
  const psql = (name: string, text: string) => {
    const r = spawnSync('psql', ['-X', '-v', 'ON_ERROR_STOP=1', '-h', database.host, '-p', database.port, '-U', database.user, '-d', name, '-c', text], { env: { ...process.env, PGPASSWORD: database.password }, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`psql: ${r.error?.message ?? r.stderr}`);
  };

  const port = await freePort();
  const password = `App-${crypto.randomBytes(9).toString('hex')}-7`;
  const env = {
    ...process.env,
    ASPNETCORE_ENVIRONMENT: 'Staging',
    ASPNETCORE_URLS: `http://127.0.0.1:${port}`,
    ASPNETCORE_HTTPS_PORT: '443',
    Lozema_UseForwardedHeaders: 'true',
    Lozema_Database__AllowDemoData: 'true',
    Lozema_AdminPassword: password,
    Lozema_DemoPassword: password,
    Lozema_Data__Default__ConnectionString: `Host=${database.host};Port=${database.port};Database=${database.name};Username=${database.user};Password=${database.password}`,
  };
  const program = path.join(folder, 'Lozema.Admin');
  const command = (...args: string[]) => {
    const r = spawnSync(program, args, { cwd: folder, env, encoding: 'utf8', timeout: 120_000 });
    if (r.status !== 0) throw new Error(`${args[0]}: ${r.stderr || r.stdout}`);
  };

  let app: ChildProcess | undefined;
  const stop = async () => {
    if (app && app.exitCode === null) {
      const ended = new Promise(resolve => { app!.once('exit', resolve); });
      app.kill('SIGTERM');
      await ended;
    }
    psql(parts['Database'] ?? 'postgres', `DROP DATABASE IF EXISTS ${database.name} WITH (FORCE)`);
  };
  psql(parts['Database'] ?? 'postgres', `CREATE DATABASE ${database.name}`);
  try {
    command('migrate');
    command('create-admin', 'app-ar');
    command('demo-data');
    psql(database.name, `
      INSERT INTO "Users" ("Username", "NormalizedUsername", "Language", "DisplayName", "Source", "PasswordHash", "PasswordSalt", "InsertDate", "InsertUserId", "IsActive")
      SELECT 'app-en', replace("NormalizedUsername", 'AR', 'EN'), 'en', 'Test Administrator', "Source", "PasswordHash", "PasswordSalt", "InsertDate", "InsertUserId", "IsActive" FROM "Users" WHERE "Username" = 'app-ar';
      INSERT INTO "UserRoles" ("UserId", "RoleId") SELECT n."UserId", r."RoleId" FROM "Users" n, "Users" o JOIN "UserRoles" r ON r."UserId" = o."UserId" WHERE n."Username" = 'app-en' AND o."Username" = 'app-ar'`);
    let log = '';
    app = spawn(program, [], { cwd: folder, env });
    for (const s of [app.stdout, app.stderr]) s?.on('data', (d: Buffer) => { log = (log + d.toString()).slice(-4000); });
    const url = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 120 && !ready && app.exitCode === null; i++) {
      ready = await fetch(`${url}/health/ready`, { headers: { 'x-forwarded-proto': 'https' }, redirect: 'manual' }).then(r => r.status === 200, () => false);
      if (!ready) await new Promise(r => { setTimeout(r, 250); });
    }
    if (!ready) throw new Error(`The application does not answer: ${log}`);
    project.provide('app', { url, password, database });
  } catch (error) {
    await stop();
    throw error;
  }
  return stop;
}
