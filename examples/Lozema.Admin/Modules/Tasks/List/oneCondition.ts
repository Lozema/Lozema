import { readQuery, writeQuery, type GridField } from '@lozema/react/grid-tools';

/** The one value of a condition in the search field. Null when it has none, or several. */
export const valueIn = (q: string, field: string, fields: readonly GridField[]): string | null => {
  const found = readQuery(q, fields).filters.filter(one => one.field === field);
  return found.length === 1 && found[0]!.values.length === 1 ? found[0]!.values[0]! : null;
};
/** The search field with this condition in place of what it said about the same. */
export const withValue = (q: string, field: string, value: string | null, fields: readonly GridField[]): string => {
  const { text, filters } = readQuery(q, fields);
  return writeQuery({ text, filters: [...filters.filter(one => one.field !== field), ...(value ? [{ field, is: 'oneOf' as const, values: [value] }] : [])] }, fields);
};
