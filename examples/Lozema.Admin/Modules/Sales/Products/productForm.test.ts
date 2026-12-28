import { changedValues } from '@lozema/react/smart-form';
import { expect, test } from 'vitest';
import { described } from '../../Shared/described.ts';
import { valuesOf } from '../../Shared/forms.ts';
import { changedByBoth, priceWithTax, sectionOf } from './productForm.ts';

const form = described({ ArabicName: 'text', AvailableSince: 'date', Note: 'longText', Price: 'number', LowStockLimit: 'number', Status: { kind: 'choice', initial: 'draft' } });
const saved = valuesOf(form, { ProductId: 1, ArabicName: 'كرسي', Status: 'active', Price: 100, AvailableSince: '2026-01-05T00:00:00.000', LastChanged: '' });

test('only what changed is sent, also when a value is emptied', () => {
  expect(changedValues(saved, saved)).toEqual({});
  expect(changedValues(saved, { ...saved, AvailableSince: null, Note: 'خشب' })).toEqual({ AvailableSince: null, Note: 'خشب' });
  expect(saved['AvailableSince']).toBe('2026-01-05');
  /* Typed and emptied again. */
  expect(changedValues(saved, { ...saved, Note: '' })).toEqual({});
});

test('the form has the fields that C# gives, and a new record begins with what C# says', () => {
  expect(Object.keys(saved)).toEqual(form.fields.map(field => field.name));
  expect(valuesOf(form)).toEqual({ ArabicName: null, AvailableSince: null, Note: null, Price: null, LowStockLimit: null, Status: 'draft' });
});

test('only what both people changed in different ways would be overwritten', () => {
  const theirs = { ...saved, Price: 90, LowStockLimit: 7 };
  expect(changedByBoth(saved, { ...saved, Note: 'خشب' }, theirs)).toEqual([]);
  expect(changedByBoth(saved, { ...saved, Price: 80 }, theirs)).toEqual(['Price']);
  expect(changedByBoth(saved, { ...saved, Price: 90 }, theirs)).toEqual([]);
});

test('an error leads to the section of its field, and one that no section knows to the first', () => {
  expect(['Price', 'LowStockLimit', 'Code', 'Unknown'].map(sectionOf)).toEqual(['price', 'stock', 'basics', 'basics']);
});

test('the price with tax is rounded as money', () => {
  expect([priceWithTax({ Price: 640.5, TaxRate: 15 }), priceWithTax({ Price: 0.1, TaxRate: 15 }), priceWithTax({ Price: 10, TaxRate: 0 }), priceWithTax({ Price: null, TaxRate: 15 })]).toEqual([736.58, 0.12, 10, null]);
});
