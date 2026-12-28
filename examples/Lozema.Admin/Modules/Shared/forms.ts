import type { DescribedChoice } from '@lozema/react/metadata';
import type { DescribedData, FormValues } from '@lozema/react/smart-form';

/** The fields of a form out of a record. Without a record, what a new one begins with. */
export const valuesOf = ({ fields }: DescribedData, record?: object | null): Record<string, unknown> => Object.fromEntries(fields.map(({ name, kind, initial }) => {
  const value: unknown = record ? (record as FormValues)[name] ?? null : initial ?? null;
  /* The server writes a day with an hour. */
  return [name, kind === 'date' && typeof value === 'string' ? value.slice(0, 10) : value];
}));

/** Without the spaces around each text, as people read it. */
export const trimmed = (values: FormValues): Record<string, unknown> => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, typeof value === 'string' ? value.trim() : value]));

/** The values that a field can have, by what is stored: their names in the language of the reader, and what they mean. */
export const choicesOf = ({ fields }: Pick<DescribedData, 'fields'>, name: string): Record<string, DescribedChoice> =>
  Object.fromEntries((fields.find(field => field.name === name)?.choices ?? []).map(one => [one.value, one]));
