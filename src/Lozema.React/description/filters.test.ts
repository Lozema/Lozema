import { expect, test } from 'vitest';
import { cases, list } from '../../../tests/description/filters.json';
import { toCriteria, type FilterCondition, type FilterField } from '../conditions/conditions';

const typeOf: Record<string, FilterField['type']> = { text: 'text', number: 'number', date: 'date', choice: 'choice', yesNo: 'yesNo' };
const fields = list.fields.map((one): FilterField => ({ name: one.name, text: one.label, type: typeOf[one.kind]! }));

/* MetadataTests.cs runs the same cases on the server, which also refuses the others in the file. */
test.each(cases)('$filter.field $filter.operator $filter.value', ({ filter, criteria }) => {
  expect(toCriteria({ match: 'all', rules: [filter as FilterCondition] }, fields)).toEqual(criteria);
});
