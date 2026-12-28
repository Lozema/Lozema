import type { DescribedData, DescribedField } from './types';

/** Why a value cannot be saved. `FormChecks` on the server finds the same. */
export type FormProblemKind = 'missing' | 'tooShort' | 'tooLong' | 'notNumber' | 'tooSmall' | 'tooLarge' | 'tooManyDecimals' | 'notDate' | 'notEmail' | 'notUrl' | 'notPattern' | 'notChoice';
export interface FormProblem {
  name: string;
  kind: FormProblemKind;
  /** The limit that it breaks. */
  limit: number | null;
}
export type FormValues = Readonly<Record<string, unknown>>;

const isDay = (text: string) => /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const isMoment = (text: string) => { const [day, time] = text.split('T'); return time !== undefined && isDay(day!) && !Number.isNaN(Date.parse(text)); };

/* As the server has them. A sign of the database or of a script has no place in an address. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const URL_OF_PAGE = /^https?:\/\/[^\s/?#]+([/?#]\S*)?$/i;

/** Whether this person may give the field a value, as `DescribedField.MayChange` says it on the server. */
export const mayChange = ({ readOnly, setOnce, setLater }: DescribedField, isNew: boolean): boolean => (isNew ? !setLater && (!readOnly || setOnce === true) : !readOnly);

const look = ({ kind, required, shortest, longest, shape, pattern, least, most, decimals, choices }: DescribedField, value: unknown): [FormProblemKind, number?] | null => {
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
  if (kind === 'choice' && choices) return choices.some(one => String(one.value) === String(value)) ? null : ['notChoice'];
  if (!isText) return null;
  if (typeof shortest === 'number' && value.length < shortest) return ['tooShort', shortest];
  if (typeof longest === 'number' && value.length > longest) return ['tooLong', longest];
  if (shape === 'email' && !EMAIL.test(value)) return ['notEmail'];
  if (shape === 'url' && !URL_OF_PAGE.test(value)) return ['notUrl'];
  // oxlint-disable-next-line security/detect-non-literal-regexp -- it comes from C# of the application, never from a person
  return pattern && !new RegExp(`^(?:${pattern})$`).test(value) ? ['notPattern'] : null;
};

/** What stands in the way of saving, one problem for each field at most, in the order of the form. Rules that need the database stay with the server. */
export const formProblems = ({ fields }: DescribedData, values: FormValues, isNew = false): FormProblem[] =>
  fields.flatMap(field => {
    const found = mayChange(field, isNew) ? look(field, values[field.name]) : null;
    return found ? [{ name: field.name, kind: found[0], limit: found[1] ?? null }] : [];
  });
