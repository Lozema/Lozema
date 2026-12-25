/* Looks at the running staging server the way a person does: a browser, the password of the server, the sign-in of the application. It only reads.
   STAGING_URL, STAGING_WEB_USER and STAGING_WEB_PASSWORD (the password of the server), STAGING_QUICK_PASSWORD (optional, the user admin)
   node tests/staging/pages.mjs [commit]
   Without the password of the server it says so and ends well, because then nothing was checked and nothing is claimed.
   It prints addresses and what is wrong with a page, never a password, a name or a value from a page: everybody can read the log. */
import fs from 'node:fs';
import path from 'node:path';
import { launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';

const { STAGING_URL: url = 'https://staging.lozema.com', STAGING_WEB_USER: username = '', STAGING_WEB_PASSWORD: password = '', STAGING_QUICK_PASSWORD: quick = '' } = process.env;
const [, , commit] = process.argv;
if (!password && url.startsWith('https:')) {
  console.log('Not checked: the secrets STAGING_WEB_USER and STAGING_WEB_PASSWORD are not set. See docs/development/staging.md.');
  process.exit(0);
}

const browser = await launch();
const context = await browser.newContext({ baseURL: url, locale: 'ar', viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...(password && { httpCredentials: { username, password, origin: new URL(url).origin } }) });
let failed = 0, passed = 0;
const say = (at, faults) => { if (faults.length) { failed++; console.log(`FAIL ${at}: ${[...new Set(faults)].join('; ')}`); } else passed++; };

/** Opens an address and says what is wrong with it. Words of a page never get into the log, so an error of a script is only counted. */
async function visit(address, look = async () => []) {
  const page = await context.newPage(), faults = [];
  page.on('pageerror', () => faults.push('an error in a script'));
  page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(url)) faults.push(`${response.status()} for ${new URL(response.url()).pathname}`); });
  try {
    const answer = await page.goto(address, { waitUntil: 'load', timeout: 30_000 });
    if (answer.status() === 200) {
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
      faults.push(...await look(page));
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) faults.push('wider than the window');
    }
  } catch (error) {
    faults.push(error.name);
  }
  await page.close();
  return faults;
}

const isDrawn = async page => (await page.locator('main h1').count() ? [] : ['no main heading']);
let isOther = false;
say('/account/sign-in', await visit('/account/sign-in', async page => {
  isOther = Boolean(commit) && !(await page.content()).includes(commit.slice(0, 12));
  return [];
}));
if (isOther && !failed) {
  console.log('Not checked: a newer commit is running already, and its own run looks at it.');
  await browser.close();
  process.exit(0);
}

/* The library: every page that this commit built, in both languages, with a component that is really drawn. */
const site = await context.request.get('/library/pages.json').then(answer => (answer.ok() ? answer.json() : null));
const built = path.join(ROOT, 'docs/library/dist/site/pages.json');
const wanted = fs.existsSync(built) ? JSON.parse(fs.readFileSync(built, 'utf8')).pages.map(page => page.name) : [];
if (!site) say('/library/pages.json', ['does not answer']);
const names = site?.pages.map(page => page.name) ?? [];
say('pages of the library', wanted.filter(name => !names.includes(name)).map(name => `${name} is missing`));
for (const lang of ['ar', 'en']) {
  for (const name of names) say(`/library/${lang}/${name}.html`, await visit(`/library/${lang}/${name}.html`, async page => {
    const drawn = page.locator('.site-live > *, .site-live-frame, .site-stage > *').first();
    await drawn.waitFor({ state: 'attached', timeout: 10_000 }).catch(() => {});
    const direction = await page.evaluate(() => getComputedStyle(document.documentElement).direction);
    return [...await isDrawn(page), ...(await drawn.count() ? [] : ['no example']), ...(direction === (lang === 'ar' ? 'rtl' : 'ltr') ? [] : [`runs ${direction}`])];
  }));
  for (const page of ['index', 'theme-editor', 'coverage']) say(`/library/${lang}/${page}.html`, await visit(`/library/${lang}/${page}.html`));
}
console.log(`Library: ${names.length} components in two languages`);

/* The application: every address with a link in the map of staging. */
if (quick) {
  const page = await context.newPage();
  await page.goto('/account/sign-in');
  await page.fill('#username', 'admin');
  await page.fill('#password', quick);
  await Promise.all([page.waitForURL(to => !to.pathname.startsWith('/account/sign-in'), { timeout: 20_000 }).catch(() => {}), page.locator('.host-sign button[type=submit]').click()]);
  const isIn = !new URL(page.url()).pathname.startsWith('/account/sign-in');
  await page.close();
  say('signing in as admin', isIn ? [] : ['refused']);
  const map = fs.readFileSync(path.join(ROOT, 'docs/STAGING-MAP.md'), 'utf8');
  const addresses = [...new Set([...map.matchAll(/^\| [^|]+ \| \[(\/[^\]]*)\]\(/gm)].map(([, address]) => address))].filter(address => !address.startsWith('/account/sign'));
  if (isIn) for (const address of addresses) say(address, await visit(address, isDrawn));
  console.log(`Application: ${isIn ? addresses.length : 0} pages`);
} else console.log('Application not checked: the secret STAGING_QUICK_PASSWORD is not set.');

await browser.close();
console.log(`${passed} checks passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
