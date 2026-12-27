import type { FieldKind, ListCriteria } from '@lozema/bridge/lists';
import type { GridField, GridQuery } from '@lozema/react/grid-tools';
import type { DescribedData } from '@lozema/react/metadata';

/** What a list is asked for: the words and the conditions of its search field, and the conditions as the list service reads them. */
export interface Asked extends Pick<GridQuery, 'text' | 'filters'> { criteria?: ListCriteria | undefined }
export const NOTHING: Asked = { text: '', filters: [] };

/** A column that a typed condition can name, with what the server keeps in it. */
export interface ListField extends GridField { stored: FieldKind }
type Texts = Readonly<Record<string, string>>;

/**
 * The columns that a typed condition can name, as C# defines them: their names, what is kept in them and their values. The page says only which ones, and in what order.
 * One that the reader has no right to see is left out. `choices` has the names of values that are records, such as warehouses, and `titles` names that are shorter here.
 */
export const fieldsOf = (list: DescribedData, ids: readonly string[], choices: Readonly<Record<string, Texts>> = {}, titles: Texts = {}): ListField[] => ids.flatMap(id => {
  const field = list.fields.find(({ name }) => name === id);
  if (!field) return [];
  const { kind, label, relation, choices: own } = field;
  const title = titles[id] ?? label;
  const values = own ?? (choices[id] && Object.entries(choices[id]).map(([value, text]) => ({ value, text })));
  if (values) {
    const options = values.map(({ value, text }) => ({ value: String(value), text }));
    /* The number of a record or of a value, and yes or no. */
    return { id, title, kind: 'choice', options, stored: relation || kind === 'number' || kind === 'yesNo' || typeof values[0]?.value === 'number' ? 'key' : 'choice' };
  }
  /* Another record without a list of names is found by its number. */
  const stored = relation ? 'number' : kind === 'number' || kind === 'date' || kind === 'moment' ? kind : 'text';
  return { id, title, stored, kind: stored === 'moment' ? 'date' : stored };
});

export const isDay = (text: string | null): text is string => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '');

/** Filters as the end of an address, without the empty ones. */
export function toAddress(filters: Record<string, string | null>): string {
  const set = Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return set.length ? `?${new URLSearchParams(set)}` : '';
}
