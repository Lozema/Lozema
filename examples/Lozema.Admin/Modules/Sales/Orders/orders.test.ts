import { expect, test } from 'vitest';
import { readQuery } from '@lozema/react/grid-tools';
import { askedFor, canCancel, fieldsOf, nextStep, NO_FILTERS, readFilters, sums, toRequest, writeFilters, type Filters } from './orders.ts';

test('an order goes one step at a time, and can be cancelled before it is on its way', () => {
  expect(['new', 'packing', 'shipped', 'done', 'cancelled'].map(nextStep)).toEqual(['packing', 'shipped', 'done', null, null]);
  expect(['new', 'packing', 'shipped', 'done', 'cancelled'].map(canCancel)).toEqual([true, true, false, false, false]);
});

test('the lines, the tax and the total agree to the cent', () => {
  const order = { OrderId: 1, CustomerName: '', OrderDate: '', Status: 'new', Payment: 'card', Version: 1, Total: 39.67, Lines: [{ OrderLineId: 1, Quantity: 3, Price: 0.1 }, { OrderLineId: 2, Quantity: 3, Price: 11.4 }] };
  expect(sums(order)).toEqual({ net: 34.5, tax: 5.17, total: 39.67 });
});

const page = { Statuses: { new: 'جديد', done: 'مكتمل' }, Payments: { cash: 'نقدًا' } };
const fields = fieldsOf(field => ({ Total: 'الإجمالي', Status: 'الحالة' })[field] ?? field, page);
const request = ({ q = '', ...part }: Partial<Filters>) => toRequest({ ...NO_FILTERS, ...part, q, asked: askedFor(q, readQuery(q, fields)) }, 'Asia/Riyadh');

test('filters come back from the address, and what is not known is left out', () => {
  const all = { ...NO_FILTERS, q: 'سامي الإجمالي>100', status: 'new', from: '2026-12-01', to: '2026-12-22', groups: ['Status', 'Payment'] };
  expect(readFilters(writeFilters(all), ['new'])).toEqual(all);
  expect(readFilters('?status=gone&from=x&groups=Status,Version,Status', ['new'])).toEqual({ ...NO_FILTERS, groups: ['Status'] });
  expect(writeFilters(NO_FILTERS)).toBe('');
});

test('words, conditions, the tab and the days are one request', () => {
  const days = [[['OrderDate'], '>=', '2026-11-30T21:00:00.000Z'], 'and', [['OrderDate'], '<', '2026-12-22T21:00:00.000Z']];
  expect(request({ q: 'سامي', status: 'new', from: '2026-12-01', to: '2026-12-22' })).toEqual({ ContainsText: 'سامي', EqualityFilter: { Status: 'new' }, Criteria: days });
  expect(request({ q: 'سامي الإجمالي>100 الحالة:مكتمل', from: '2026-12-01', to: '2026-12-22' })).toEqual({ ContainsText: 'سامي', EqualityFilter: {}, Criteria: [days, 'and', [[['Total'], '>', 100], 'and', [['Status'], 'in', [['done']]]]] });
  expect(request({})).toEqual({ ContainsText: '', EqualityFilter: {} });
});

test('a condition that nobody can read is searched for, and never left out', () => {
  expect(request({ q: 'الإجمالي>كثير سامي' })).toEqual({ ContainsText: 'الإجمالي>كثير سامي', EqualityFilter: {} });
});
