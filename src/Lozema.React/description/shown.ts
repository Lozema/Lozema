import { formatDate, formatDateTime, formatMoney, formatNumber, type Reader } from '@lozema/core';
import type { DescribedField } from './types';

/** One of the values that a field may have. */
export interface SmartChoice {
  value: string | number;
  text: string;
}

const yesNo = { ar: ['نعم', 'لا'], en: ['Yes', 'No'] } as const;

/** A value of a record as people read it. A form, a table and a list write it alike. An empty one gives an empty text. */
export const shownAs = ({ kind, decimals, currency }: DescribedField, value: unknown, choices: readonly SmartChoice[] | null | undefined, reader: Reader): string => {
  if (value === null || value === undefined) return '';
  const chosen = choices?.find(one => String(one.value) === String(value));
  if (chosen) return chosen.text;
  if (typeof value === 'number' && currency) return formatMoney(value, currency, reader);
  if (typeof value === 'number' && kind === 'number') return formatNumber(value, reader, { minimumFractionDigits: decimals ?? 0, maximumFractionDigits: decimals ?? 20 });
  if (typeof value === 'boolean' && kind === 'yesNo') return yesNo[reader.language][value ? 0 : 1];
  if (typeof value === 'string' && value && kind === 'date') return formatDate(value, reader);
  if (typeof value === 'string' && value && kind === 'moment') return formatDateTime(value, reader);
  return typeof value === 'object' ? '' : String(value);
};
