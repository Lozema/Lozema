import { expect, test } from 'vitest';
import { decisionsOf } from './reviews';

const proposals = [{ id: 'title', before: 'Chair', after: 'Office chair' }, { id: 'weight', after: 12 }, { id: 'color', before: null, after: 'Black' }];
test('only what a person decided is given back, with the value to save', () => {
  expect(decisionsOf(proposals, {})).toEqual([]);
  expect(decisionsOf(proposals, { color: { choice: 'changed', value: 'Gray' }, title: { choice: 'refused' }, weight: { choice: 'accepted' } })).toEqual([
    { id: 'title', choice: 'refused', value: 'Chair' },
    { id: 'weight', choice: 'accepted', value: 12 },
    { id: 'color', choice: 'changed', value: 'Gray' },
  ]);
});
test('a change that changes nothing is a yes, and a refused new value leaves the field empty', () => {
  expect(decisionsOf(proposals, { title: { choice: 'changed' }, weight: { choice: 'refused' }, color: { choice: 'changed', value: 'Black' } })).toEqual([
    { id: 'title', choice: 'accepted', value: 'Office chair' },
    { id: 'weight', choice: 'refused', value: null },
    { id: 'color', choice: 'accepted', value: 'Black' },
  ]);
});
test('an answer about something that was not proposed is left out', () => {
  expect(decisionsOf(proposals, { price: { choice: 'accepted' } })).toEqual([]);
});
