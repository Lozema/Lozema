/* What the library lacks may only become less. floor.json says how much of each measure is still open.
   node docs/library/site/completeness/check.mjs [--write], after pnpm build --web */
import fs from 'node:fs';
import path from 'node:path';

const HERE = import.meta.dirname, FLOOR = path.join(HERE, 'floor.json');
export const faults = (floor, measures) => measures.flatMap(({ id, done, of }) => (floor[id] === undefined ? [`${id} is not in floor.json. Run: pnpm coverage:floor`] : of - done > floor[id] ? [`${id}: ${of - done} of ${of} are missing, ${floor[id]} were before`] : []));

const planted = [[{ a: 1 }, 1, 2, 0], [{ a: 1 }, 0, 2, 1], [{}, 2, 2, 1]].every(([floor, done, of, count]) => faults(floor, [{ id: 'a', done, of }]).length === count);
if (!planted) throw new Error('The check of the coverage does not find a planted fault');

const { measures } = JSON.parse(fs.readFileSync(path.join(HERE, '../../dist/site/coverage.json'), 'utf8'));
const table = ['| Measure | Done | Of |', '| --- | --- | --- |', ...measures.map(one => `| ${one.en} | ${one.done} | ${one.of} |`)].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## The library, measured\n\n${table}\n`);
console.log(table);
if (process.argv.includes('--write')) fs.writeFileSync(FLOOR, `${JSON.stringify(Object.fromEntries(measures.map(({ id, done, of }) => [id, of - done])), null, 2)}\n`);
const found = faults(JSON.parse(fs.readFileSync(FLOOR, 'utf8')), measures);
for (const one of found) console.error(one);
process.exit(found.length ? 1 : 0);
