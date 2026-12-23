import { expect, test } from 'vitest';
import { inParts, nameIn, NO_FILTERS, readFilters, toRequest, undoOf, writeFilters } from './products.ts';

const known = { Statuses: { active: '' }, StockStates: { low: '' } };

test('filters come back from the address, and unknown values are none', () => {
  const all = { q: 'كرسي', category: '3', status: 'active', stock: 'low' };
  expect(readFilters(writeFilters(all), known)).toEqual(all);
  expect(readFilters('?category=x&status=toString&stock=none', known)).toEqual(NO_FILTERS);
  expect(toRequest(all)).toEqual({ ContainsText: 'كرسي', EqualityFilter: { CategoryId: 3, Status: 'active', StockState: 'low' } });
});

test('a long selection goes in parts, and nothing is lost', () => {
  const ids = Array.from({ length: 201 }, (_, i) => i);
  expect(inParts(ids).map(part => part.length)).toEqual([100, 100, 1]);
  expect(inParts(ids).flat()).toEqual(ids);
  expect(inParts([])).toEqual([]);
});

test('undo asks for the status before, and only if nobody changed it since', () => {
  expect(undoOf([{ ProductId: 1, Status: 'active', WasStatus: 'draft' }])).toEqual([{ ProductId: 1, Status: 'draft', WasStatus: 'active' }]);
});

test('a missing English name shows the Arabic one', () => {
  expect([nameIn('en', { ArabicName: 'أ' }), nameIn('en', { ArabicName: 'أ', EnglishName: 'A' }), nameIn('ar', { ArabicName: 'أ', EnglishName: 'A' })]).toEqual(['أ', 'A', 'أ']);
});
