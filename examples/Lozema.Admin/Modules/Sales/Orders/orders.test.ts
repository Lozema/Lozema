import { expect, test } from 'vitest';
import { canCancel, nextStep, NO_FILTERS, readFilters, sums, toRequest, writeFilters } from './orders.ts';

test('an order goes one step at a time, and can be cancelled before it is on its way', () => {
  expect(['new', 'packing', 'shipped', 'done', 'cancelled'].map(nextStep)).toEqual(['packing', 'shipped', 'done', null, null]);
  expect(['new', 'packing', 'shipped', 'done', 'cancelled'].map(canCancel)).toEqual([true, true, false, false, false]);
});

test('the lines, the tax and the total agree to the cent', () => {
  const order = { OrderId: 1, CustomerName: '', OrderDate: '', Status: 'new', Payment: 'card', Version: 1, Total: 39.67, Lines: [{ OrderLineId: 1, Quantity: 3, Price: 0.1 }, { OrderLineId: 2, Quantity: 3, Price: 11.4 }] };
  expect(sums(order)).toEqual({ net: 34.5, tax: 5.17, total: 39.67 });
});

test('filters come back from the address, and an unknown status is none', () => {
  const all = { q: 'سامي', status: 'new', from: '2026-12-01', to: '2026-12-22' };
  expect(readFilters(writeFilters(all), ['new'])).toEqual(all);
  expect(readFilters('?status=gone&from=x', ['new'])).toEqual(NO_FILTERS);
  expect(toRequest(all, 'Asia/Riyadh')).toEqual({ ContainsText: 'سامي', EqualityFilter: { Status: 'new' }, Criteria: [[['OrderDate'], '>=', '2026-11-30T21:00:00.000Z'], 'and', [['OrderDate'], '<', '2026-12-22T21:00:00.000Z']] });
});
