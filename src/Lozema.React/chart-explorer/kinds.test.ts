import { expect, test } from 'vitest';
import { KINDS, readExploration, type ExploreDimension, type ExploreKind, type ExploreMeasure } from './exploration';
import { choiceOf, MOST_NAMES, reasonAgainst, valuesOf, type ExploreRow } from './kinds';

const orders: ExploreMeasure = { id: 'orders', title: 'Orders', adds: true };
const average: ExploreMeasure = { id: 'average', title: 'Average', adds: false, by: ['day', 'city'] };
const day: ExploreDimension = { id: 'day', title: 'Day', type: 'time' };
const week: ExploreDimension = { id: 'week', title: 'Day of the week', type: 'order' };
const city: ExploreDimension = { id: 'city', title: 'City', type: 'names' };
const rows = (count: number, value = (at: number) => at + 1 as number | null): ExploreRow[] => Array.from({ length: count }, (_, at) => ({ by: `n${String(at).padStart(3, '0')}`, value: value(at) }));
const divided = (count: number, splits: number): ExploreRow[] => rows(count).flatMap(row => Array.from({ length: splits }, (_, at) => ({ ...row, split: `s${at}` })));
const judge = (kind: ExploreKind, answer: ExploreRow[], dimension: ExploreDimension, measure = orders) => reasonAgainst(kind, valuesOf(answer, dimension, measure), dimension, measure, answer.some(row => row.split));

test('a chart that would mislead has a reason', () => {
  expect(judge('line', rows(4), city)).toBe('noOrder');
  expect(judge('line', rows(4), week)).toBe('noOrder');
  expect(judge('line', rows(1), day)).toBe('onePoint');
  expect(judge('line', rows(4), day)).toBeNull();
  expect(judge('bar', rows(4), day)).toBe('timeAcross');
  expect(judge('column', rows(13), city)).toBe('manyNames');
  expect(judge('column', rows(12), city)).toBeNull();
  expect(judge('column', rows(63), day)).toBe('manyMoments');
  expect(judge('column', divided(3, 6), city)).toBe('manySeries');
  expect(judge('stacked', rows(3), city)).toBe('noSplit');
  expect(judge('stacked', divided(3, 2), city)).toBeNull();
  expect(judge('stacked', divided(3, 2), city, average)).toBe('noSum');
  expect(judge('stacked', [{ by: 'a', split: 'x', value: -1 }, { by: 'a', split: 'y', value: 2 }], city)).toBe('negative');
  expect(judge('heatmap', rows(3), city)).toBe('noSplit');
  expect(judge('heatmap', divided(2, 25), city)).toBe('manyColumns');
});

test('a donut shows the parts of one whole and nothing else', () => {
  expect(judge('donut', rows(6), city)).toBeNull();
  expect(judge('donut', rows(7), city)).toBe('manyParts');
  expect(judge('donut', rows(3), city, average)).toBe('noSum');
  expect(judge('donut', rows(3), day)).toBe('isTime');
  expect(judge('donut', rows(3, at => at - 1), city)).toBe('negative');
  expect(judge('donut', rows(3, at => (at ? at : null)), city)).toBe('gaps');
  expect(judge('donut', divided(3, 2), city)).toBe('hasSplit');
});

test('names come with the largest first, moments and steps in their order, and what is left out is counted', () => {
  const found = valuesOf(rows(MOST_NAMES + 12), city, orders);
  expect([found.categories.length, found.left, found.categories[0], found.series[0]!.values[0]]).toEqual([MOST_NAMES, 12, 'n041', 42]);
  expect(valuesOf([{ by: '2026-12-02', value: 1 }, { by: '2026-12-01', value: 9 }], day, orders).categories).toEqual(['2026-12-01', '2026-12-02']);
  expect(valuesOf([{ by: 'b', value: 1 }, { by: 'a', value: 9 }], week, orders).categories).toEqual(['b', 'a']);
});

test('a missing part of a sum is nothing, and a missing average is not known', () => {
  const answer: ExploreRow[] = [{ by: 'a', split: 'x', value: 5 }, { by: 'a', split: 'y', value: 3 }, { by: 'b', split: 'x', value: 4 }, { by: 'c', split: 'y', value: null }];
  const partOf = (measure: ExploreMeasure) => { const { categories, series } = valuesOf(answer, city, measure); return [categories.indexOf('b'), categories.indexOf('c')].map(at => series.find(one => one.id === 'y')!.values[at]); };
  expect(partOf(orders)).toEqual([0, null]);
  expect(partOf(average)).toEqual([null, null]);
});

test('what was chosen is drawn when it is right, and the best one otherwise', () => {
  const pick = (wanted: ExploreKind | null, answer: ExploreRow[], dimension: ExploreDimension, kinds: readonly ExploreKind[] = KINDS) => choiceOf(wanted, kinds, valuesOf(answer, dimension, orders), dimension, orders, answer.some(row => row.split)).kind;
  expect([pick('donut', rows(4), city), pick('donut', rows(9), city), pick(null, rows(5), day), pick(null, rows(20), day), pick(null, rows(5), week)]).toEqual(['donut', 'bar', 'column', 'line', 'column']);
  /* Too many divisions for colors leave the heatmap, and too many for that nothing. */
  expect([pick(null, divided(3, 9), city), pick(null, divided(3, 30), city), pick(null, rows(3), city, ['line'])]).toEqual(['heatmap', null, null]);
  const { offered, refused } = choiceOf(null, KINDS, valuesOf(rows(4), city, orders), city, orders, false);
  expect([...offered, ...refused.map(one => one.kind)].toSorted()).toEqual([...KINDS].toSorted());
});

test('a saved exploration comes back as it was, and without what this person may not see', () => {
  const saved = { measure: 'average', by: 'day', split: 'city', kind: 'line' } as const;
  expect(readExploration(JSON.stringify(saved), [orders, average], [day, week, city])).toEqual(saved);
  expect(readExploration(saved, [orders], [day, week, city])).toEqual({ ...saved, measure: 'orders' });
  /* An average is not divided by the day of the week here. */
  expect(readExploration({ measure: 'average', by: 'week', split: 'week', kind: 'pie' }, [average], [week, day])).toEqual({ measure: 'average', by: 'day', split: null, kind: null });
  expect(readExploration({ measure: 'orders', by: 'day', split: 'day' }, [orders], [day])).toEqual({ measure: 'orders', by: 'day', split: null, kind: null });
  expect([readExploration('{', [orders], [day])?.measure, readExploration(null, [], [day]), readExploration(null, [orders], [])]).toEqual(['orders', null, null]);
});
