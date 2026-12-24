import fs from 'node:fs';
import { expect, test } from 'vitest';
import { pageChecks } from '../../../../tests/lib/library-matrix.mjs';
import { reasonFor, unseen } from './unseen.mjs';
import { asked, measure, type LibraryPage } from './measure.mjs';

const entry = (id: string, build = 'whole', gaps: { severity: string; work: string; text: string; ar: string }[] = []) => ({ id, ar: 'أ', en: id, category: 'c', priority: 'Core', build, gaps, wanted: [], references: [{}], required: { shows: ['busy', 'disabled'] } });
const words = { ar: true, en: true };
const page: LibraryPage = { name: 'Button', covers: ['A'], shows: ['loading'], states: ['hover'], variants: ['size="small"'], controls: [{ name: 'size' }], properties: [{ name: 'size', type: 'Size', values: ['small', 'large'], documented: words }, { name: 'icon', type: 'IconName', values: ['a', 'b'], documented: { ar: false, en: true } }], events: [{ name: 'onClick', documented: words }], codes: ['react'], sections: { ar: ['live', 'tokens', 'themes'], en: ['live', 'themes'] }, omitted: ['keys'], tested: true, pictures: false };
const of = (pages: LibraryPage[], entries = [entry('A'), entry('B')]) => {
  const { measures, entries: states } = measure({ entries, pages, checks: pageChecks });
  return { number: (id: string) => { const one = measures.find(other => other.id === id)!; return [one.done, one.of]; }, states, measures };
};

test('there are eighteen measures, each with an explanation in both languages', () => {
  const { measures } = of([page]);
  expect(new Set(measures.map(one => one.id)).size).toBe(18);
  expect(measures.filter(one => !/[\u0600-\u06ff]/.test(one.how.ar) || !one.how.en || one.done > one.of)).toEqual([]);
});

test('an entry counts only for what its page really has', () => {
  const { number } = of([page]);
  expect(number('built')).toEqual([2, 2]);
  expect(number('example')).toEqual([1, 2]);
  expect(number('properties')).toEqual([1, 2]);
  expect(number('variants')).toEqual([1, 2]);
  expect(number('states')).toEqual([1, 4]);
  expect(number('framework')).toEqual([0, 2]);
  expect(number('responsive')).toEqual([7, 14]);
  expect(number('themes')).toEqual([6, 12]);
  expect(number('pictures')).toEqual([0, 2]);
  /* In both languages or not at all; a part left out with a reason is not asked for. */
  expect(number('sections')).toEqual([2, 2 * asked.length - 1]);
});

test('an entry without a page counts nowhere but in what was built', () => {
  const { measures, states } = of([]);
  expect(measures.filter(one => one.done).map(one => one.id)).toEqual(['built', 'references']);
  expect(states.map(one => one.class)).toEqual(['undocumented', 'undocumented']);
});

test('a gap is never hidden by a page', () => {
  const { states } = of([page], [entry('A', 'part', [{ severity: 'high', work: 'DS-07', text: 'a', ar: 'أ' }]), entry('B', 'part', [{ severity: 'owner', work: 'x', text: 'a', ar: 'أ' }]), entry('C', 'none', [{ severity: 'high', work: 'DS-12', text: 'a', ar: 'أ' }]), entry('D', 'other', [{ severity: 'low', work: 'DS-09', text: 'a', ar: 'أ' }])]);
  expect(states.map(one => one.class)).toEqual(['part', 'owner', 'missing', 'other']);
});

test('a value that no example shows is named, still counts, and has a reason on the page', () => {
  const { unseen: found } = measure({ entries: [entry('A')], pages: [page], checks: pageChecks });
  expect(found).toEqual([{ page: 'Button', property: 'size', values: ['large'] }]);
  const real = JSON.parse(fs.readFileSync(new URL('../../dist/site/coverage.json', import.meta.url), 'utf8')) as { unseen: { page: string; property: string; why: string[] | null }[] };
  expect(real.unseen.filter(one => !one.why).map(one => `${one.page}.${one.property}`)).toEqual([]);
  /* A reason that explains nothing any more goes. */
  const used = new Set(real.unseen.map(one => reasonFor(one.page, one.property)));
  expect(Object.entries(unseen).filter(([, why]) => !used.has(why)).map(([key]) => key)).toEqual([]);
});
