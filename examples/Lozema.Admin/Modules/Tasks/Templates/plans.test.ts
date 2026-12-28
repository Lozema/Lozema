import { expect, test } from 'vitest';
import { depthOf, withNew, without, type Plan } from './plans.ts';

const plans: Plan[] = [{ Key: 1, Title: 'a' }, { Key: 2, ParentKey: 1, Title: 'a1' }, { Key: 3, ParentKey: 2, Title: 'a1x' }, { Key: 4, Title: 'b' }];

test('a task goes with everything under it', () => {
  expect(without(plans, 1).map(one => one.Key)).toEqual([4]);
  expect(without(plans, 2).map(one => one.Key)).toEqual([1, 4]);
});
test('a new task stands behind the others under the same one', () => {
  expect(withNew(plans, 'new', 1).map(one => one.Title)).toEqual(['a', 'a1', 'a1x', 'new', 'b']);
  expect(withNew(plans, 'new').at(-1)).toEqual({ Key: 5, Title: 'new' });
  expect(depthOf(plans, plans[2]!)).toBe(2);
});
