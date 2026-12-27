import type { DescribedData, DescribedField } from './types';

/** Why a value cannot be saved. `FormChecks` on the server finds the same. */
export type FormProblemKind = 'missing' | 'tooLong' | 'notNumber' | 'tooSmall' | 'tooLarge' | 'tooManyDecimals' | 'notDate';
export interface FormProblem {
  name: string;
  kind: FormProblemKind;
  /** The limit that it breaks. */
  limit: number | null;
}
export type FormValues = Readonly<Record<string, unknown>>;

const isDay = (text: string) => /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const isMoment = (text: string) => { const [day, time] = text.split('T'); return time !== undefined && isDay(day!) && !Number.isNaN(Date.parse(text)); };

const look = ({ kind, required, longest, least, most, decimals }: DescribedField, value: unknown): [FormProblemKind, number?] | null => {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return required ? ['missing'] : null;
  const isText = typeof value === 'string';
  if (kind === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return ['notNumber'];
    if (typeof decimals === 'number' && Number(value.toFixed(decimals)) !== value) return ['tooManyDecimals', decimals];
    if (typeof least === 'number' && value < least) return ['tooSmall', least];
    return typeof most === 'number' && value > most ? ['tooLarge', most] : null;
  }
  if (kind === 'date') return isText && isDay(value) ? null : ['notDate'];
  if (kind === 'moment') return isText && isMoment(value) ? null : ['notDate'];
  return isText && typeof longest === 'number' && value.length > longest ? ['tooLong', longest] : null;
};

/** What stands in the way of saving, one problem for each field at most, in the order of the form. Rules that need the database stay with the server. */
export const formProblems = ({ fields }: DescribedData, values: FormValues): FormProblem[] =>
  fields.flatMap(field => {
    const found = field.readOnly ? null : look(field, values[field.name]);
    return found ? [{ name: field.name, kind: found[0], limit: found[1] ?? null }] : [];
  });
