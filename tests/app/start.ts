import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { isChromium } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';

/** What every test of the application gets from `inject('app')`. */
export interface RunningApp {
  url: string;
  password: string;
  /** The packages of the example module: signed by a publisher that the application trusts, and by a stranger. */
  modules: { trusted: string; stranger: string };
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

/* Safari and Firefox keep the cookies of a sign-in only on a secure address, so there stands what stands before the application on a server: a proxy that ends HTTPS. */
async function secure(to: number): Promise<https.Server> {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lozema-key-'));
  try {
    const [key, cert] = ['key.pem', 'cert.pem'].map(name => path.join(folder, name)) as [string, string];
    const r = spawnSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost', '-keyout', key, '-out', cert], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`openssl: ${r.error?.message ?? r.stderr}`);
    const server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (request, response) => {
      const passed = http.request({ host: '127.0.0.1', port: to, method: request.method, path: request.url, headers: { ...request.headers, 'x-forwarded-proto': 'https' } }, answer => {
        response.writeHead(answer.statusCode!, answer.headers);
        answer.pipe(response);
      });
      passed.on('error', () => { response.destroy(); });
      request.pipe(passed);
    });
    await new Promise<void>(resolve => { server.listen(0, 'localhost', resolve); });
    return server;
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}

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

  /* Made as somebody outside this repository would make them, with the command and keys of their own. */
  const made = fs.mkdtempSync(path.join(os.tmpdir(), 'lozema-modules-'));
  const tool = (...args: string[]) => {
    const r = spawnSync('dotnet', ['run', '--project', path.join(ROOT, 'src/Lozema.Modules.Cli'), '-c', 'Release', '--no-build', '--', ...args], { cwd: made, encoding: 'utf8', timeout: 120_000 });
    if (r.status !== 0) throw new Error(`lozema-module ${args[0]}: ${r.stderr}${r.stdout}`);
  };
  const packed = (who: string) => {
    tool('keys', who);
    tool('pack', path.join(ROOT, 'examples/modules/Announcements'), '--key', `${who}.private.pem`, '--out', who);
    return path.join(made, who, 'example.announcements-1.0.0.lzmod');
  };
  const modules = { trusted: packed('trusted'), stranger: packed('stranger') };

  const port = await freePort();
  const password = `App-${crypto.randomBytes(9).toString('hex')}-7`;
  const env = {
    ...process.env,
    ASPNETCORE_ENVIRONMENT: 'Staging',
    ASPNETCORE_URLS: `http://127.0.0.1:${port}`,
    ASPNETCORE_HTTPS_PORT: '443',
    Lozema_Modules__TrustedPublishers__Example: fs.readFileSync(path.join(made, 'trusted.public.pem'), 'utf8'),
    /* All tests sign in from one address. AccountTests tries the limit. */
    Lozema_AccountRateLimit__Enabled: 'false',
    Lozema_UseForwardedHeaders: 'true',
    Lozema_Database__AllowDemoData: 'true',
    Lozema_AdminPassword: password,
    Lozema_DemoPassword: password,
    Lozema_Data__Default__ConnectionString: `Host=${database.host};Port=${database.port};Database=${database.name};Username=${database.user};Password=${database.password}`,
  };
  const program = path.join(folder, 'Lozema.Admin');
  const command = (...args: string[]) => {
    const r = spawnSync(program, args, { cwd: folder, env, encoding: 'utf8', timeout: 120_000 });
    if (r.status !== 0) throw new Error(`${args[0]}: ${r.stderr}${r.stdout}`);
  };

  let app: ChildProcess | undefined;
  let proxy: https.Server | undefined;
  const stop = async () => {
    proxy?.closeAllConnections();
    proxy?.close();
    if (app && app.exitCode === null) {
      const ended = new Promise(resolve => { app!.once('exit', resolve); });
      app.kill('SIGTERM');
      await ended;
    }
    fs.rmSync(made, { recursive: true, force: true });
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
    if (!isChromium) proxy = await secure(port);
    project.provide('app', { url: proxy ? `https://localhost:${(proxy.address() as net.AddressInfo).port}` : url, password, modules, database });
  } catch (error) {
    await stop();
    throw error;
  }
  return stop;
}
