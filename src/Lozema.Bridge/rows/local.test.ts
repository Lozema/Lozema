import { expect, test } from 'vitest';
import { childrenOf, sorted } from './local.ts';

const names = (rows: readonly object[]) => rows.map(row => (row as { name: string }).name);

test('names follow the letters of the language, and numbers their value', () => {
  const rows = [{ name: 'يوسف', total: 9 }, { name: 'أحمد', total: 100 }, { name: 'منى', total: 20 }, { name: 'آمال', total: 0.5 }];
  expect(names(sorted(rows, ['name'], 'ar'))).toEqual(['آمال', 'أحمد', 'منى', 'يوسف']);
  expect(names(sorted(rows, ['total desc'], 'ar'))).toEqual(['أحمد', 'منى', 'يوسف', 'آمال']);
});
test('empty values come last in both directions, and equal rows stay as they were', () => {
  const rows = [{ name: 'a', city: null }, { name: 'b', city: 'Cairo' }, { name: 'c', city: 'Aden' }, { name: 'd', city: 'Cairo' }, { name: 'e' }, { name: 'f', city: '' }];
  expect(names(sorted(rows, ['city'], 'en')).join('')).toBe('cbdaef');
  expect(names(sorted(rows, ['city desc'], 'en')).join('')).toBe('bdcaef');
});
test('several columns count one after the other, and a column can sort by another value', () => {
  const rows = [{ name: 'a', city: 'x', n: 1 }, { name: 'b', city: 'y', n: 2 }, { name: 'c', city: 'x', n: 3 }];
  expect(names(sorted(rows, ['city desc', 'n desc'], 'en')).join('')).toBe('bca');
  expect(names(sorted(rows, ['n'], 'en', { n: row => -(row['n'] as number) })).join('')).toBe('cba');
  expect(rows[0]!.n).toBe(1);
});
test('a row whose parent is not there stands on the first level', () => {
  const rows = [{ id: 1 }, { id: 2, up: 1 }, { id: 3, up: 9 }, { id: 4, up: 1 }];
  const { first, below } = childrenOf(rows, row => row.id, row => row.up);
  expect([first.map(row => row.id), below(rows[0]!).map(row => row.id)]).toEqual([[1, 3], [2, 4]]);
});
