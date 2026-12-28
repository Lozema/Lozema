import { expect, test } from 'vitest';
import { toCriteria, type FilterField } from '../conditions/conditions';
import { chosenFilter } from './chosenFilter';

const field = (type: FilterField['type'], items?: FilterField['items']): FilterField => ({ name: 'Field', text: 'Field', type, items });

test('nothing chosen is no condition', () => expect(chosenFilter(field('text'), [])).toBeNull());
test('choices go to the server with the kind of value that it knows', () => {
  const status = field('choice', [{ value: 1, text: 'New' }, { value: 2, text: 'Paid' }]);
  const filter = chosenFilter(status, ['2', '1'])!;
  expect(filter.rules).toEqual([{ field: 'Field', operator: 'oneOf', value: [2, 1] }]);
  expect(toCriteria(filter, [status])).toEqual([['Field'], 'in', [[2, 1]]]);
  expect(() => chosenFilter(status, ['9'])).toThrow('"9" is not among the items');
});
test('days, numbers, texts, yes and no', () => {
  expect(chosenFilter(field('date'), ['2026-12-31'])!.rules).toEqual([{ field: 'Field', operator: 'on', value: '2026-12-31' }]);
  expect(chosenFilter(field('number'), ['5', '0'])).toEqual({ match: 'any', rules: [{ field: 'Field', operator: 'is', value: 5 }, { field: 'Field', operator: 'is', value: 0 }] });
  expect(chosenFilter(field('yesNo'), ['false'])!.rules).toEqual([{ field: 'Field', operator: 'is', value: false }]);
  expect(chosenFilter(field('text'), ['Riyadh'])!.rules).toEqual([{ field: 'Field', operator: 'is', value: 'Riyadh' }]);
  expect(() => chosenFilter(field('number'), ['December'])).toThrow('rangeOf');
});
test('a month is all of its days', () => {
  const day = field('date');
  expect(toCriteria(chosenFilter(day, ['11', '12'], month => [`2026-${month}-01`, `2026-${month}-${month === '11' ? 30 : 31}`])!, [day])).toEqual([
    [[['Field'], '>=', '2026-11-01'], 'and', [['Field'], '<', '2026-12-01']], 'or', [[['Field'], '>=', '2026-12-01'], 'and', [['Field'], '<', '2027-01-01']],
  ]);
});
