import { expect, test } from 'vitest';
import type { FilterField } from '@lozema/react/conditions';
import { addressOf, listOf, namesOf, periodOf, readLook, unitOf, USUAL, without, type Time } from './orderAnalysis.ts';
import { NO_FILTERS, type Filters } from './orderList.ts';

const fields: readonly FilterField[] = [{ name: 'Payment', text: 'Payment', type: 'choice', items: [{ value: 'card', text: 'Card' }, { value: 'cash', text: 'Cash' }] }, { name: 'CustomerName', text: 'Customer', type: 'text' }];
const card = { field: 'Payment', operator: 'oneOf', value: ['card'] } as const;
const noor = { field: 'CustomerName', operator: 'is', value: 'Noor' } as const;
const time = (first: string, last: string): Time => ({ FirstDay: `${first}T00:00:00`, LastDay: `${last}T00:00:00`, Orders: 1, Total: 1 });

test('a chart asks with every filter but its own', () => {
  const filters: Filters = { ...NO_FILTERS, status: 'new', where: [card, noor] };
  expect(without(filters, 'Payment', fields, 'UTC')).toContain('Noor');
  expect(without(filters, 'Payment', fields, 'UTC')).not.toContain('card');
  /* Its own choice does not change the question, so the chart does not load again. */
  expect(without(filters, 'Payment', fields, 'UTC')).toBe(without({ ...filters, where: [noor] }, 'Payment', fields, 'UTC'));
  expect(without(filters, 'status', fields, 'UTC')).toBe(without({ ...filters, status: null }, 'status', fields, 'UTC'));
});

test('a part of the time stays inside the period that was chosen before', () => {
  const december = time('2026-12-01', '2026-12-31');
  expect(periodOf(december, null, '2026-12-22')).toEqual({ kind: 'between', from: '2026-12-01', to: '2026-12-31' });
  expect(periodOf(december, { kind: 'between', from: '2026-12-10', to: '2026-12-20' }, '2026-12-22')).toEqual({ kind: 'between', from: '2026-12-10', to: '2026-12-20' });
});

test('days, months and years have names of their own', () => {
  expect([[time('2026-12-01', '2026-12-01')], [time('2026-12-01', '2026-12-31')], [time('2026-01-01', '2026-12-31')], []].map(unitOf)).toEqual(['Day', 'Month', 'Year', 'Day']);
  expect(namesOf([time('2026-12-01', '2026-12-01')], 'ar')).toEqual(['2026-12-01']);
  expect(namesOf([time('2026-12-01', '2026-12-31')], 'en')).toEqual(['Dec 2026']);
  expect(namesOf([time('2026-01-01', '2026-12-31')], 'en')).toEqual(['2026']);
});

test('the address keeps what differs from the usual look, and the list gets the filters alone', () => {
  const known = ['period', 'status', 'Payment', 'CustomerName'];
  const filters: Filters = { ...NO_FILTERS, status: 'new' };
  const usual = readLook('', known);
  expect(usual).toEqual({ look: 'charts', shown: USUAL });
  expect(addressOf(NO_FILTERS, usual)).toBe('');
  const other = { look: 'fields', shown: ['status', 'CustomerName'] } as const;
  expect(readLook(addressOf(filters, other), known)).toEqual(other);
  /* A filter that is no longer offered is left out. */
  expect(readLook('?shown=gone,status', known).shown).toEqual(['status']);
  expect(listOf(filters)).toBe('../orders?status=new');
});
