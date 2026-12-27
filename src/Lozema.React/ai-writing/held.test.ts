import { expect, test } from 'vitest';
import { placeOf } from './held';

const text = 'one two three';
const two = { from: 4, to: 7 };
test('a part stays where it is, and moves with what is written before it', () => {
  expect(placeOf(text, text, two)).toEqual(two);
  expect(placeOf(text, 'one two three four', two)).toEqual(two);
  expect(placeOf(text, 'zero one two three', two)).toEqual({ from: 9, to: 12 });
  expect(placeOf(text, 'two three', two)).toEqual({ from: 0, to: 3 });
});
test('a part that somebody changed is never replaced', () => {
  expect(placeOf(text, 'one twenty three', two)).toBeNull();
  expect(placeOf(text, 'one three', two)).toBeNull();
  expect(placeOf(text, '', two)).toBeNull();
});
test('an empty field has a place too', () => {
  expect(placeOf('', '', { from: 0, to: 0 })).toEqual({ from: 0, to: 0 });
});
