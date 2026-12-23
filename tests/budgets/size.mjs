/* Size budgets of what a browser downloads. node tests/budgets/size.mjs [--self-test]   Build first. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { readFile, ROOT } from '../lib/source-files.mjs';

const measure = (file, how) => {
  if (fs.statSync(file).isDirectory()) return fs.readdirSync(file).reduce((sum, f) => sum + measure(path.join(file, f), how), 0);
  const bytes = fs.readFileSync(file);
  return how === 'gzip' ? zlib.gzipSync(bytes, { level: 9 }).length : bytes.length;
};
const over = (size, limit) => size > limit;

if (process.argv.includes('--self-test')) {
  const good = over(101, 100) && !over(100, 100);
  console.log(good ? 'size, self-test: a planted overrun was found' : 'FAIL size self-test');
  process.exit(good ? 0 : 1);
}
let failed = 0;
for (const [file, limits] of Object.entries(JSON.parse(readFile('tests/budgets/budgets.json'))).filter(([f]) => f !== 'about')) {
  for (const [how, limit] of Object.entries(limits)) {
    const size = measure(path.join(ROOT, file), how);
    if (over(size, limit)) failed++;
    console.log(`${over(size, limit) ? 'FAIL' : 'ok  '} ${file}: ${size} bytes ${how}, limit ${limit}`);
  }
}
process.exit(failed ? 1 : 0);
