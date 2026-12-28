import { expect, test } from 'vitest';
import cases from '../../../tests/description/cases.json';
import { formProblems } from './checks';
import type { DescribedField } from './types';

const plain: DescribedField = { name: 'it', label: 'It', kind: 'text' };

/* FormChecksTests.cs runs the same cases on the server. */
test.each(cases)('$what', ({ field, values, problem, limit, isNew }) => {
  for (const value of values) {
    const found = formProblems({ version: 1, key: 'Test', fields: [{ ...plain, ...(field as Partial<DescribedField>) }] }, { it: value }, isNew);
    expect(found, JSON.stringify(value)).toEqual(problem ? [{ name: 'it', kind: problem, limit: limit ?? null }] : []);
  }
});

test('a field that was never filled is missing, and the order is that of the form', () => {
  const fields = [{ ...plain, name: 'b', required: true }, plain, { ...plain, name: 'a', required: true }];
  expect(formProblems({ version: 1, key: 'Test', fields }, {}).map(one => one.name)).toEqual(['b', 'a']);
});
