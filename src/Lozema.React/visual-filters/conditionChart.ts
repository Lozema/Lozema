import { chosenFilter } from '../chart-choice/chosenFilter';
import { toCriteria, type FilterCondition, type FilterField } from '../conditions/conditions';
import type { VisualFilter } from './FilterChart';

export interface ConditionChartOptions extends Pick<VisualFilter, 'kind' | 'measure' | 'load' | 'format'> {
  /** The text that people search for, which narrows the charts too. */
  search?: string | undefined;
}

/**
 * The chart of a field whose filter comes from `useConditionFilters`. Both write the same condition.
 * What it asks is the body of a request to the server, `{ Criteria, ContainsText }`, with the conditions of all other fields and never its own.
 * A field of the type `choice` takes several values, every other one a single value.
 */
export const conditionChart = (field: FilterField, fields: readonly FilterField[], conditions: readonly FilterCondition[], onConditions: (conditions: FilterCondition[]) => void, { search, ...chart }: ConditionChartOptions): VisualFilter => {
  const others = conditions.filter(one => one.field !== field.name);
  const own = conditions.find(one => one.field === field.name);
  /* A condition that a chart cannot show, such as "not Riyadh", still holds and stands in words below the bar. */
  const values = own?.operator === 'oneOf' && Array.isArray(own.value) ? own.value : own?.operator === 'is' || own?.operator === 'on' ? [own.value] : [];
  return {
    ...chart, id: field.name, single: field.type !== 'choice', chosen: values.map(String),
    onChosen: chosen => onConditions([...others, ...(chosenFilter(field, chosen)?.rules ?? []) as FilterCondition[]]),
    ask: JSON.stringify({ Criteria: toCriteria({ match: 'all', rules: [...others] }, fields) ?? undefined, ContainsText: search || undefined }),
  };
};
