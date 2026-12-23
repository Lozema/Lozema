import { toMoment } from '@lozema/core';

/** A filter of the list services of the framework. */
export type Criteria = unknown[];

export const isDay = (text: string | null): text is string => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '');

/** The first moment of a day in the zone of the reader, in UTC. Where the clocks change at midnight the day starts an hour later. */
const startOf = (day: string, zone: string): string => new Date((toMoment(day, '00:00', zone) ?? toMoment(day, '01:00', zone))!).toISOString();
const dayAfter = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** The days of the reader as a filter on a moment. Both days are included, and either can be open. */
export function daysAsCriteria(field: string, from: string | null, to: string | null, zone: string): Criteria | undefined {
  const limits: Criteria[] = [];
  if (from) limits.push([[field], '>=', startOf(from, zone)]);
  if (to) limits.push([[field], '<', startOf(dayAfter(to), zone)]);
  return limits.length === 2 ? [limits[0], 'and', limits[1]] : limits[0];
}

/** Filters as the end of an address, without the empty ones. */
export function toAddress(filters: Record<string, string | null>): string {
  const set = Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return set.length ? `?${new URLSearchParams(set)}` : '';
}
