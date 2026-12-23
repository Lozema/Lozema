import { describe, expect, test } from 'vitest';
import { isFilterComplete, toCriteria, type FilterCondition, type FilterField, type FilterGroup } from './conditions';
import { found, leavesOf, pathOf, rowsOf } from './tree';

const fields: FilterField[] = [{ name: 'Name', text: 'Name', type: 'text' }, { name: 'Total', text: 'Total', type: 'number' }, { name: 'Date', text: 'Date', type: 'date' }, { name: 'Status', text: 'Status', type: 'choice' }, { name: 'IsPaid', text: 'Paid', type: 'yesNo' }];
const all = (...rules: FilterGroup['rules']): FilterGroup => ({ match: 'all', rules });
const one = (field: string, operator: FilterCondition['operator'], value: FilterCondition['value'] = null) => toCriteria(all({ field, operator, value }), fields);

describe('conditions become criteria of the framework', () => {
  test('texts, with the signs of a pattern searched as themselves', () => {
    expect(one('Name', 'contains', ' Noor ')).toEqual([['Name'], 'like', '%Noor%']);
    expect(one('Name', 'starts', '50%_[!')).toEqual([['Name'], 'like', '50!%!_![!!%', '!']);
    expect(one('Name', 'without', 'x')).toEqual([[['Name'], 'not like', '%x%'], 'or', ['is null', ['Name']]]);
    expect(one('Name', 'empty')).toEqual([['is null', ['Name']], 'or', [['Name'], '=', '']]);
  });
  test('a day is everything from its start to the next one, also at the end of a year', () => {
    expect(one('Date', 'on', '2026-12-31')).toEqual([[['Date'], '>=', '2026-12-31'], 'and', [['Date'], '<', '2027-01-01']]);
    expect(one('Date', 'after', '2028-02-28')).toEqual([['Date'], '>=', '2028-02-29']);
    expect(one('Date', 'between', ['2026-12-01', '2026-12-22'])).toEqual([[['Date'], '>=', '2026-12-01'], 'and', [['Date'], '<', '2026-12-23']]);
  });
  test('numbers, choices, yes and no', () => {
    expect(one('Total', 'between', [0, 5])).toEqual([[['Total'], '>=', 0], 'and', [['Total'], '<=', 5]]);
    expect(one('Status', 'oneOf', [1, 2])).toEqual([['Status'], 'in', [[1, 2]]]);
    expect(one('IsPaid', 'is', false)).toEqual([['IsPaid'], '=', false]);
  });
  test('groups keep their own rule', () => {
    const paid: FilterCondition = { field: 'IsPaid', operator: 'is', value: true };
    const large: FilterCondition = { field: 'Total', operator: 'more', value: 9 };
    expect(toCriteria(all(paid, { match: 'any', rules: [paid, large] }), fields)).toEqual([[['IsPaid'], '=', true], 'and', [[['IsPaid'], '=', true], 'or', [['Total'], '>', 9]]]);
    expect(toCriteria(all(), fields)).toBeNull();
  });
  test('an incomplete filter is refused, because without that condition it would show other records', () => {
    for (const [operator, value] of [['contains', ' '], ['is', null], ['between', [5, null]], ['between', [5, 1]], ['oneOf', []]] as const) {
      const filter = all({ field: 'Total', operator, value });
      expect(isFilterComplete(filter)).toBe(false);
      expect(() => toCriteria(filter, fields)).toThrow();
    }
    expect(isFilterComplete(all({ match: 'any', rules: [] }))).toBe(false);
    expect(() => one('Password', 'filled')).toThrow('Password');
  });
});

describe('trees', () => {
  const tree = [{ value: 'a', text: 'أثاث', items: [{ value: 'b', text: 'كراسي', items: [{ value: 'c', text: 'شبكي' }, { value: 'd', text: 'جلد' }] }, { value: 'e', text: 'قديم', disabled: true }] }, { value: 'f', text: 'هدايا' }];
  test('path, lowest items and rows', () => {
    expect(pathOf(tree, 'd').map(item => item.value)).toEqual(['a', 'b', 'd']);
    expect(leavesOf(tree[0]!)).toEqual(['c', 'd']);
    expect(rowsOf(tree, new Set(['a'])).map(row => [row.item.value, row.level, row.position, row.size])).toEqual([['a', 1, 1, 2], ['b', 2, 1, 2], ['e', 2, 2, 2], ['f', 1, 2, 2]]);
  });
  test('a search keeps the way to what it finds, and what is below it', () => {
    expect(found(tree, 'جلد').open).toEqual(['b', 'a']);
    expect(rowsOf(found(tree, 'جلد').items, new Set(['a', 'b'])).map(row => row.item.value)).toEqual(['a', 'b', 'd']);
    expect(rowsOf(found(tree, 'كراسى').items, new Set(['a', 'b'])).map(row => row.item.value)).toEqual(['a', 'b', 'c', 'd']);
    expect(found(tree, 'xyz').items).toEqual([]);
  });
});
