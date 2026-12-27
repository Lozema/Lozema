import { expect, test, vi } from 'vitest';
import type { FilterCondition, FilterField } from '../conditions/conditions';
import { conditionChart } from './conditionChart';

const status: FilterField = { name: 'Status', text: 'Status', type: 'choice', items: [{ value: 1, text: 'New' }, { value: 2, text: 'Sent' }] };
const day: FilterField = { name: 'Day', text: 'Day', type: 'date' };
const fields = [status, day];
const chart = { measure: 'Orders', load: () => Promise.resolve([]) };
const chartOf = (field: FilterField, conditions: FilterCondition[], onConditions = vi.fn<(next: FilterCondition[]) => void>(), search = '') => conditionChart(field, fields, conditions, onConditions, { ...chart, search });

test('what is asked has the other conditions and the search, never its own', () => {
  const conditions: FilterCondition[] = [{ field: 'Status', operator: 'oneOf', value: [2] }, { field: 'Day', operator: 'on', value: '2026-12-24' }];
  expect(JSON.parse(chartOf(status, conditions).ask)).toEqual({ Criteria: [[['Day'], '>=', '2026-12-24'], 'and', [['Day'], '<', '2026-12-25']] });
  expect(JSON.parse(chartOf(day, conditions, undefined, 'Sara').ask)).toEqual({ Criteria: [['Status'], 'in', [[2]]], ContainsText: 'Sara' });
  expect(chartOf(status, conditions).ask).toBe(chartOf(status, conditions.slice(1)).ask);
  expect(chartOf(status, []).ask).toBe('{}');
});
test('a choice writes the same condition as the field, and keeps the others', () => {
  const change = vi.fn<(next: FilterCondition[]) => void>();
  const conditions: FilterCondition[] = [{ field: 'Day', operator: 'on', value: '2026-12-24' }];
  chartOf(status, conditions, change).onChosen(['2', '1']);
  expect(change).toHaveBeenLastCalledWith([conditions[0], { field: 'Status', operator: 'oneOf', value: [2, 1] }]);
  chartOf(day, conditions, change).onChosen([]);
  expect(change).toHaveBeenLastCalledWith([]);
});
test('it shows what the field says, and nothing for a condition that a chart cannot show', () => {
  expect(chartOf(status, [{ field: 'Status', operator: 'oneOf', value: [1, 2] }])).toMatchObject({ chosen: ['1', '2'], single: false });
  expect(chartOf(day, [{ field: 'Day', operator: 'on', value: '2026-12-24' }])).toMatchObject({ chosen: ['2026-12-24'], single: true });
  expect(chartOf(status, [{ field: 'Status', operator: 'noneOf', value: [1] }]).chosen).toEqual([]);
});
