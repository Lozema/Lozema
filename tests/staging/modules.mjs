/* Takes the example module through its whole life on the running staging server, as an administrator does it: installed, turned on, used, updated, taken back and removed
   with its data. Once inside the application and once in a closed process. At the end nothing of it is left. A module that was there before is never touched.
   STAGING_URL, STAGING_WEB_USER, STAGING_WEB_PASSWORD, STAGING_QUICK_PASSWORD as in pages.mjs
   node tests/staging/modules.mjs
   It prints steps, never a password or a value from a page. */
import path from 'node:path';
import { launch } from '../lib/browser.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { report } from './report.mjs';

const { STAGING_URL: url = 'https://staging.lozema.com', STAGING_WEB_USER: user = '', STAGING_WEB_PASSWORD: secret = '', STAGING_QUICK_PASSWORD: quick = '' } = process.env;
const username = user.trim(), password = secret.trim();
const WORDS = {
  ar: {
    install: 'تثبيت', agree: 'أوافق على ما تصل إليه', on: 'تشغيل', off: 'إيقاف', open: 'فتح', update: 'تحديث إلى 1.1.0', back: 'العودة إلى 1.0.0', remove: 'إزالة', erase: 'حذف بياناتها أيضًا', gone: 'إزالة وحذف البيانات',
    unknown: /الموقّع غير مسجل في إعدادات هذا الخادم/, closed: 'في عملية مغلقة', add: 'إعلان جديد', title: 'العنوان', text: 'النص', save: 'حفظ', names: { example: 'الإعلانات', closed: 'الإعلانات المغلقة' },
  },
  en: {
    install: 'Install', agree: 'I agree to what it can reach', on: 'Turn on', off: 'Turn off', open: 'Open', update: 'Update to 1.1.0', back: 'Go back to 1.0.0', remove: 'Remove', erase: 'Delete its data too', gone: 'Remove and delete data',
    unknown: /Whoever signed it is not in the settings of this server/, closed: 'In a closed process', add: 'New announcement', title: 'Title', text: 'Text', save: 'Save', names: { example: 'Announcements', closed: 'Closed announcements' },
  },
};
const KINDS = { example: 'A module inside the application', closed: 'A module in a closed process' };
const file = (kind, version) => path.join(ROOT, `tests/staging/modules/${kind}.announcements-${version}.lzmod`);

if ((!password && url.startsWith('https:')) || !quick) {
  for (const what of Object.values(KINDS)) report(what, 'NOT VERIFIED', 'the secrets are not set, so nothing was opened. See docs/development/staging.md.');
  process.exit(1);
}

const browser = await launch();
const context = await browser.newContext({ baseURL: url, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...(password && { httpCredentials: { username, password, origin: new URL(url).origin } }) });
const page = await context.newPage();
page.setDefaultTimeout(45_000);

await page.goto('/account/sign-in');
await page.fill('#username', 'admin');
await page.fill('#password', quick);
await Promise.all([page.waitForURL(to => !to.pathname.startsWith('/account/sign-in')), page.locator('.host-sign button[type=submit]').click()]);
await page.goto('/modules');
/* The language is the one that the account has. */
const w = WORDS[await page.locator('html').getAttribute('lang')];
const button = (within, name) => within.getByRole('button', { name, exact: true });

async function live(kind) {
  const card = page.getByRole('region', { name: w.names[kind], exact: true });
  const dialog = page.getByRole('alertdialog');
  const inside = kind === 'closed' ? page.frameLocator('iframe.host-frame') : page;
  const title = `Staging check ${Date.now()}`;
  let step = 'opening the page of modules', isMine = false;
  const at = what => { step = what; console.log(`${kind}: ${what}`); };
  const isStillThere = async () => {
    await page.goto(`/m/${kind}.announcements`);
    await inside.getByRole('heading', { name: title }).waitFor();
    await page.goto('/modules');
  };
  const remove = async () => {
    await button(card, w.off).or(button(card, w.on)).first().waitFor();
    if (await button(card, w.off).count()) await button(card, w.off).click();
    await button(card, w.remove).click();
    await dialog.getByLabel(w.erase).check();
    await button(dialog, w.gone).click();
    await card.waitFor({ state: 'detached' });
  };

  try {
    await page.goto('/modules', { waitUntil: 'networkidle' });
    if (await card.count()) return ['NOT VERIFIED', 'a module of this name is there already, and was left as it is'];
    at('upload 1.0.0');
    await page.setInputFiles('input[type=file]', file(kind, '1.0.0'));
    const refused = page.getByText(w.unknown).first();
    await button(card, w.install).or(refused).first().waitFor();
    if (await refused.count()) return ['NOT VERIFIED', 'the server does not know the key of its publisher. See docs/development/staging.md.'];
    at('install');
    await button(card, w.install).click();
    await dialog.getByLabel(w.agree).check();
    await button(dialog, w.install).click();
    isMine = true;
    at('turn on');
    await button(card, w.on).click();
    if (kind === 'closed') await card.getByText(w.closed, { exact: true }).waitFor();
    at('use');
    await card.getByRole('link', { name: w.open, exact: true }).click();
    await inside.getByRole('link', { name: w.add }).click();
    /* A person sees that the page does not take anything yet. The browser of a test would type into nothing. */
    await inside.locator('[data-module]:not([inert])').getByLabel(w.title).waitFor();
    await inside.getByLabel(w.title).fill(title);
    await inside.getByLabel(w.text).fill('Staging check');
    await button(inside, w.save).click();
    await inside.getByRole('heading', { name: title }).waitFor();
    at('update to 1.1.0');
    await page.goto('/modules');
    await page.setInputFiles('input[type=file]', file(kind, '1.1.0'));
    await button(card, w.update).click();
    await button(dialog, w.update).click();
    await button(card, w.back).waitFor();
    await isStillThere();
    at('go back to 1.0.0');
    await button(card, w.back).click();
    await button(dialog, w.back).click();
    await button(card, w.update).waitFor();
    await isStillThere();
    at('remove with its data');
    await remove();
    isMine = false;
    if ((await page.goto(`/m/${kind}.announcements`)).status() !== 404) throw new Error('its page still answers');
    return ['VERIFIED', 'installed, turned on, used, updated to 1.1.0, taken back to 1.0.0 with its data, and removed'];
  } catch (error) {
    /* The first line says what was waited for. What follows can hold words of the page. */
    const why = `${step}: ${String(error.message).split('\n')[0]}`;
    if (!isMine) return ['FAILED', why];
    const left = await page.goto('/modules', { waitUntil: 'networkidle' }).then(remove).then(() => 'It was removed again.', () => `It is still installed: remove ${kind}.announcements by hand at /modules.`);
    return ['FAILED', `${why}. ${left}`];
  }
}

for (const [kind, what] of Object.entries(KINDS)) {
  const [state, why] = await live(kind);
  report(what, state, why);
  if (state === 'FAILED') process.exitCode = 1;
}
await browser.close();
