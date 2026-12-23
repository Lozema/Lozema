/* Runs everything and writes results/summary.json and results/logs/.
   node run.mjs            all parts, about four minutes on four cores
   node run.mjs 1          one part: 1 rules and findings, 2 pages, library and accessibility, 3 take today's pictures, 4 compare them with baseline/, 5 speed (run it alone), 6 matrix
   Needs Node 18 or later, Playwright with Chromium, and axe-core (set AXE to axe.min.js). */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { ROOT } from './lib.mjs';
const NOW = path.join(os.tmpdir(), 'lozema-baseline-now'), PARTS = {
  1: [4, [['azure-lock.mjs'], ['design-lint.mjs'], ['design-lint.mjs', '--self-test'], ['gates.mjs'], ['roadmap.mjs'], ['contrast.mjs'], ['findings-a.mjs'], ['findings-b.mjs'], ['findings-c.mjs'], ['acceptance.mjs']]],
  2: [4, [['inherit.mjs'], ['library.mjs', 'ar'], ['library.mjs', 'en'], ...['lozema-white', 'azure-accessible'].flatMap(t => ['ar', 'en'].map(l => ['responsive.mjs', t, l])), ...[['lozema-white', [1440, 1024, 390]], ['azure-accessible', [1440, 390]], ['azure-dark', [1440]]].flatMap(([t, w]) => w.flatMap(w => ['ar', 'en'].map(l => ['a11y.mjs', t, l, String(w)])))]],
  3: [3, ['classic', 'accessible', 'dark', 'white', 'components'].map(g => ['baseline.mjs', 'capture', NOW, g])],
  4: [1, [['baseline.mjs', 'compare', path.join(ROOT, 'baseline'), NOW], ['baseline.mjs', 'self-test']]],
  5: [1, [['perf.mjs', 'size'], ['perf.mjs', 'load'], ['perf.mjs', 'work'], ['perf.mjs', 'memory'], ['perf.mjs', 'report']]],
  6: [1, [['matrix-check.mjs']]] };
const want = process.argv[2] ? [process.argv[2]] : Object.keys(PARTS), file = path.join(ROOT, 'results/summary.json'), logs = path.join(ROOT, 'results/logs'); fs.mkdirSync(logs, { recursive: true });
const sum = { suites: {} }; let bad = 0;
const one = a => new Promise(d => { const t = Date.now(), p = spawn(process.execPath, a, { cwd: path.join(ROOT, 'tests') }); let o = ''; p.stdout.on('data', x => o += x); p.stderr.on('data', x => o += x); p.on('close', c => { const n = a.map(x => x.startsWith('/') ? path.basename(x) : x).join(' ').replace('.mjs', ''), last = o.trim().split('\n').filter(x => !/^\s/.test(x)).at(-1) || ''; fs.writeFileSync(path.join(logs, n.replace(/[^\w-]+/g, '-') + '.txt'), o); sum.suites[n] = { pass: c === 0, result: last.slice(0, 200), seconds: Math.round((Date.now() - t) / 1000) }; if (c) bad++; console.log(c ? 'FAIL' : 'PASS', n.padEnd(38), last.slice(0, 120)); d(); }); });
for (const k of want) { const [n, l] = PARTS[k]; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < l.length) await one(l[i++]); })); }
if (process.argv[2] && fs.existsSync(file)) sum.suites = { ...JSON.parse(fs.readFileSync(file, 'utf8')).suites, ...sum.suites };
const all = Object.values(sum.suites); sum.finished = new Date().toISOString(); sum.suites_total = all.length; sum.suites_passed = all.filter(x => x.pass).length; fs.writeFileSync(file, JSON.stringify(sum, null, 1) + '\n'); console.log(`${sum.suites_passed} of ${sum.suites_total} suites pass`); process.exit(bad ? 1 : 0);
