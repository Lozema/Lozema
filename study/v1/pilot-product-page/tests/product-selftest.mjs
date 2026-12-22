/* Do the scenario tests notice real faults? Plants one fault at a time in a copy of the pilot and expects the named scenario to fail. */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFile } from 'node:child_process'; import { ROOT, suite } from './lib.mjs';
const { ok, end } = suite('scenarios-selftest.json');
const F = [
  ['layout change resets the form', 'record-page.js', 's.layout = layout; const y', 's.layout = layout; s.values = structuredClone(s.base); s.changed.clear(); const y', 11, 'tabbed'],
  ['layout change loads the record again', 'product-page.js', 'R.setLayout(S, t.value, draw); return;', 'R.setLayout(S, t.value, draw); api.load(1); return;', 10, 'classic'],
  ['upload restarts when the layout changes', 'record-page.js', 's.layout = layout; const y', 's.layout = layout; s.uploads.forEach(u => u.pct = 0); const y', 12, 'tabbed'],
  ['a closed section hides its error', 'record-page.js', 'if (bad) s.errors[k] = bad; }', "if (bad && k !== 'pweight') s.errors[k] = bad; }", 13, 'tabbed'],
  ['a second click saves twice', 'product-page.js', "if (S.saving || !can('edit')) return; if", "if (!can('edit')) return; if", 14, 'classic'],
  ['a failed save loses the entry', 'product-page.js', "if (!x.kind) { done(); throw x; }", "if (!x.kind) { done(); throw x; } s.values = structuredClone(s.base); s.changed.clear();", 15, 'classic'],
  ['a locked price can be edited', 'record-page.js', "d.ro || !s.can(d.perm || 'edit')", "d.ro || !s.can('edit')", 21, 'tabbed']
];
const one = async ([name, file, a, b, n, layout]) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plant-')); fs.cpSync(path.join(ROOT, 'app'), dir + '/app', { recursive: true }); fs.cpSync(path.join(ROOT, 'src/pilot-media'), dir + '/src/pilot-media', { recursive: true }); fs.mkdirSync(dir + '/tests'); for (const f of ['lib.mjs', 'product-scenarios.mjs']) fs.copyFileSync(path.join(ROOT, 'tests', f), dir + '/tests/' + f); const t = dir + '/app/assets/' + file, s = fs.readFileSync(t, 'utf8'); if (s.split(a).length !== 2) return ok(name, false, 'the text to change was not found once'); fs.writeFileSync(t, s.replace(a, () => b)); const r = await new Promise(d => execFile('node', [dir + '/tests/product-scenarios.mjs', layout, 'ar'], { env: { ...process.env, ONLY: String(n) } }, (e, o) => d(o))); fs.rmSync(dir, { recursive: true }); ok(name, /^FAIL/m.test(r), r.split('\n')[0].slice(0, 200)); };
await end(Array.from({ length: 3 }, () => async () => { while (F.length) await one(F.shift()); }));
