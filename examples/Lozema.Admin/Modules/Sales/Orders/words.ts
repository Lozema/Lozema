import { readQuery, writeQuery, type GridField } from '@lozema/react/grid-tools';

/** The same columns, named by their keys and not in the language of a reader. */
export const withoutLanguage = (fields: readonly GridField[]): GridField[] =>
  fields.map(({ id, kind, options }) => ({ id, kind, title: id, ...(options ? { options: options.map(({ value }) => ({ value, text: value })) } : {}) }));

/** Writes a query again with the names of other fields. One that cannot be read stays as it was typed. */
export function inWordsOf(target: readonly GridField[], typed: string, fields: readonly GridField[]): string {
  const query = readQuery(typed, fields);
  return query.problems.length || !query.filters.length ? typed : writeQuery(query, target);
}
