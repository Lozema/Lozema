import type { FilterCondition, FilterField, FilterGroup } from '../conditions/conditions';

/** From and to, both included, for a value that stands for many: a month, or the orders between 100 and 500. */
export type ChosenRange = readonly [from: string | number, to: string | number];

const idOf = (value: string | number | boolean) => String(value);
const single = (field: FilterField, id: string): FilterCondition => {
  if (field.type === 'yesNo') return { field: field.name, operator: 'is', value: id === 'true' };
  if (field.type === 'date') return { field: field.name, operator: 'on', value: id };
  if (field.type === 'text') return { field: field.name, operator: 'is', value: id };
  const value = Number(id);
  if (!id.trim() || Number.isNaN(value)) throw new Error(`"${id}" is not a number. Give the chart the numbers of "${field.name}" as its ids, or say with \`rangeOf\` what each one stands for.`);
  return { field: field.name, operator: 'is', value };
};

/**
 * What was chosen in a chart as a condition for the list beside it, for `toCriteria`. `null` when nothing is chosen: the list then shows everything.
 * The ids of the chart are the values of the field. For a month or another span say with `rangeOf` what an id stands for.
 */
export const chosenFilter = (field: FilterField, chosen: readonly string[], rangeOf?: (id: string) => ChosenRange): FilterGroup | null => {
  if (!chosen.length) return null;
  if (field.type === 'choice' && !rangeOf) {
    /* The items have the kind of value that the server knows: 2 and not "2". */
    const values = chosen.map(id => {
      const item = field.items?.find(({ value }) => idOf(value) === id);
      if (!item) throw new Error(`"${id}" is not among the items of "${field.name}".`);
      return item.value;
    });
    return { match: 'all', rules: [{ field: field.name, operator: 'oneOf', value: values }] };
  }
  return { match: 'any', rules: chosen.map(id => (rangeOf ? { field: field.name, operator: 'between', value: [...rangeOf(id)] as [string, string] | [number, number] } : single(field, id))) };
};
