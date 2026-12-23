import { expect, test } from 'vitest';
import { growth, ordersOf, readPeriod } from './dashboard.ts';

test('an unknown period is the usual one', () => {
  expect([readPeriod('?days=90'), readPeriod('?days=8'), readPeriod('')]).toEqual(['90', '30', '30']);
});

test('growth is a share of the period before, and unknown when that was empty', () => {
  expect([growth(150, 100), growth(50, 100), growth(0, 100), growth(10, 0)]).toEqual([0.5, -0.5, -1, null]);
});

test('the link to the orders holds the whole period', () => {
  expect(ordersOf([{ FirstDay: '2026-12-01', LastDay: '2026-12-07' }, { FirstDay: '2026-12-08', LastDay: '2026-12-09' }])).toBe('orders?from=2026-12-01&to=2026-12-09');
});
