import { toCriteria, type ListCriteria } from '@lozema/bridge/lists';

export const isDay = (text: string | null): text is string => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '');

/** The days of the reader as a filter on a moment. Both days are included, and either can be open. */
export const daysAsCriteria = (field: string, from: string | null, to: string | null, zone: string): ListCriteria | undefined =>
  toCriteria([...(from ? [{ field, is: 'from' as const, values: [from] }] : []), ...(to ? [{ field, is: 'to' as const, values: [to] }] : [])], { [field]: 'moment' }, zone);

/* The third part of such a condition is the moment. */
const momentIn = (day: string, is: 'from' | 'above', zone: string) => (toCriteria([{ field: 'x', is, values: [day] }], { x: 'moment' }, zone) as unknown as [unknown, string, string])[2];
/** The first moment of a day of the reader, in UTC. */
export const dayAsMoment = (day: string, zone: string): string => momentIn(day, 'from', zone);
/** The first moment after a day of the reader, in UTC. */
export const dayAfterAsMoment = (day: string, zone: string): string => momentIn(day, 'above', zone);

/** Filters as the end of an address, without the empty ones. */
export function toAddress(filters: Record<string, string | null>): string {
  const set = Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return set.length ? `?${new URLSearchParams(set)}` : '';
}
