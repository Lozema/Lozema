import type { GridField } from '@lozema/react/grid-tools';
import { expect, test } from 'vitest';
import { NO_FILTERS, readFilters, writeFilters } from './filters.ts';
import { valueIn, withValue } from './oneCondition.ts';

const fields: GridField[] = [
  { id: 'status', title: 'الحالة', other: 'Status', kind: 'choice', free: true, options: [{ value: 'open', text: 'مفتوحة', other: 'open' }, { value: 'done', text: 'مكتملة', other: 'done' }] },
  { id: 'priority', title: 'الأولوية', other: 'Priority', kind: 'choice', options: [{ value: 'high', text: 'عالية', other: 'high' }] },
];

test('the address holds everything that the list shows, and nothing for the usual list', () => {
  const filters = { q: 'عقد status:open', project: '7', group: 'due' as const, sort: ['Priority desc', 'DueDate'] };
  expect(readFilters(writeFilters(filters))).toEqual(filters);
  expect(writeFilters(NO_FILTERS)).toBe('');
  expect(readFilters('')).toEqual(NO_FILTERS);
});

test('what does not belong into the address is left out', () => {
  expect(readFilters('?project=1;drop&group=color&sort=Title,a b c,DueDate DESC')).toEqual({ ...NO_FILTERS, sort: ['Title', 'DueDate DESC'] });
});

test('a choice beside the search changes only its own condition', () => {
  expect(valueIn('عقد status:open', 'status', fields)).toBe('open');
  expect(valueIn('status:open,done', 'status', fields)).toBeNull();
  const high = withValue('عقد status:open', 'priority', 'high', fields);
  expect([valueIn(high, 'status', fields), valueIn(high, 'priority', fields)]).toEqual(['open', 'high']);
  expect(high).toContain('عقد');
  expect(withValue('عقد status:open', 'status', null, fields)).toBe('عقد');
});
