/* Proves that no existing Azure token value changed.
   267 token names of P3, read as the browser computes them, in three Azure themes and high contrast, in both languages: 2,136 values.
   node azure-lock.mjs            compare app/ with the frozen file azure-tokens.lock.json
   node azure-lock.mjs --freeze   write the frozen file from source-p3/ (done once, before any change)
   CANDIDATE=<folder>             compare another build, for example the production one: any folder below this package with an index.html */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { ROOT, serve, chromium, suite } from './lib.mjs';
const LOCK = path.join(ROOT, 'tests/azure-tokens.lock.json'), MODES = ['azure-classic', 'azure-accessible', 'azure-dark', 'contrast'], LANGS = ['ar', 'en'], P3 = path.join(ROOT, 'source-p3/assets/tokens.css');
const read = async (dir, names, sabotage) => { const base = await serve(dir), b = await chromium.launch(), p = await b.newPage(); if (sabotage) await p.route('**/tokens.css', async r => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()) + sabotage }); }); await p.goto(base + '/index.html'); const out = await p.evaluate(([n, M, L]) => { const h = document.documentElement, o = {}; for (const m of M) for (const l of L) { h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr'; h.dataset.lzTheme = m; const c = getComputedStyle(h); for (const k of n) o[`${m}|${l}|${k}`] = c.getPropertyValue(k).trim(); } return o; }, [names, MODES, LANGS]); await b.close(); return out; };
const names = [...new Set(fs.readFileSync(P3, 'utf8').match(/--lozema-[a-z0-9-]+(?=\s*:)/g))].sort(), sha = crypto.createHash('sha256').update(fs.readFileSync(P3)).digest('hex');
if (process.argv.includes('--freeze')) { const values = await read('source-p3', names); fs.writeFileSync(LOCK, JSON.stringify({ about: 'Frozen values of the approved-for-review preview P3. Never edit by hand.', source: 'source-p3/assets/tokens.css', sha256: sha, tokens: names.length, modes: MODES, languages: LANGS, values: Object.keys(values).length, data: values }, null, 0).replace(/","/g, '",\n"') + '\n'); console.log('frozen', Object.keys(values).length); process.exit(0); }
const lock = JSON.parse(fs.readFileSync(LOCK, 'utf8')), diff = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]), { ok, end } = suite('azure-tokens.json');
await end([async () => {
  const [src, now, bad] = await Promise.all([read('source-p3', names), read(process.env.CANDIDATE || 'app', names), read(process.env.CANDIDATE || 'app', names, '[data-lz-theme=azure-dark]{--lozema-bg-page:#010203!important}')]);
  const keys = Object.keys(lock.data), d = diff(lock.data, now), missing = keys.filter(k => now[k] === '' && lock.data[k] !== ''), colors = keys.filter(k => /^#|^rgb|^hsl/.test(lock.data[k]));
  ok('the frozen file matches the untouched P3 copy', !diff(lock.data, src).length && lock.sha256 === sha, { sha256: sha });
  ok('2,136 values compared', keys.length === 2136, { names: names.length, modes: MODES.length, languages: LANGS.length, values: keys.length, inTheThreeAzureThemes: keys.filter(k => !k.startsWith('contrast')).length, inHighContrast: keys.filter(k => k.startsWith('contrast')).length, directColorValues: colors.length });
  ok('no value changed', !d.length, { different: d.length, list: d.slice(0, 20).map(k => [k, lock.data[k], now[k]]) }); ok('no name removed', !missing.length, missing.slice(0, 20));
  ok('self-test: one changed color is caught', (x => x.length >= 2 && x.every(k => k.startsWith('azure-dark')))(diff(lock.data, bad)), diff(lock.data, bad));
  fs.writeFileSync(path.join(ROOT, 'results/azure-tokens.csv'), 'mode,language,token,before,after,same\n' + keys.map(k => { const [m, l, t] = k.split('|'); return [m, l, t, `"${lock.data[k].replace(/"/g, '""')}"`, `"${now[k].replace(/"/g, '""')}"`, lock.data[k] === now[k] ? 'yes' : 'NO'].join(','); }).join('\n') + '\n');
}]);
