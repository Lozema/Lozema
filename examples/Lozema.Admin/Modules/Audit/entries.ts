import { toMoment } from '@lozema/core';

/** One field of an entry, as FieldChange.cs writes it. A value that is left out was empty. */
export interface FieldChange {
  Field: string;
  Type: 'text' | 'number' | 'date' | 'yesNo' | 'secret';
  Old?: string | number | boolean;
  New?: string | number | boolean;
  OldText?: string;
  NewText?: string;
}
export interface Entry {
  AuditEntryId: number;
  Time: string;
  Username?: string;
  Action: string;
  RecordType: string;
  RecordId: string;
  RecordName?: string;
  IPAddress?: string;
  RequestId?: string;
  Changes: FieldChange[];
}

/** AuditNames.cs, written into the page in its language. */
export interface Names {
  Actions: Record<string, string>;
  Fields: Record<string, string>;
  Rights: Record<string, string>;
  Types: Record<string, { Name: string; Fields: Record<string, string>; Values: Record<string, Record<string, string>> }>;
}

const RIGHTS = new Set(['Rights', 'GrantedRights', 'RefusedRights']);

/** An entry never hides what it holds: a name that is no longer known is shown as it was stored. */
export const fieldName = (names: Names, type: string, field: string): string => names.Types[type]?.Fields[field] ?? names.Fields[field] ?? field;

/** The name of a value that is a key, or null when the value says enough by itself. */
export function valueName(names: Names, type: string, change: FieldChange, value: string | number | boolean): string | null {
  const stored = value === change.Old ? change.OldText : value === change.New ? change.NewText : undefined;
  if (stored) return stored;
  return (RIGHTS.has(change.Field) ? names.Rights : names.Types[type]?.Values[change.Field])?.[String(value)] ?? null;
}

export interface Filters {
  q: string;
  person: string | null;
  action: string | null;
  type: string | null;
  from: string | null;
  to: string | null;
}
export const NO_FILTERS: Filters = { q: '', person: null, action: null, type: null, from: null, to: null };

/** The filters stand in the address, so a filtered log can be kept, shared and opened again. */
export function readFilters(address: string): Filters {
  const given = new URLSearchParams(address);
  const day = (name: string) => (/^\d{4}-\d{2}-\d{2}$/.test(given.get(name) ?? '') ? given.get(name) : null);
  return { q: given.get('q') ?? '', person: /^\d+$/.test(given.get('person') ?? '') ? given.get('person') : null, action: given.get('action') || null, type: given.get('type') || null, from: day('from'), to: day('to') };
}
export function writeFilters(filters: Filters): string {
  const set = Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return set.length ? `?${new URLSearchParams(set)}` : '';
}

type Criteria = unknown[];
/** The first moment of a day in the zone of the reader, in UTC. Where the clocks change at midnight the day starts an hour later. */
const startOf = (day: string, zone: string): string => new Date((toMoment(day, '00:00', zone) ?? toMoment(day, '01:00', zone))!).toISOString();
const dayAfter = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** What the list service takes. Both days are included. */
export function toRequest({ q, person, action, type, from, to }: Filters, zone: string): { ContainsText: string; EqualityFilter: Record<string, string>; Criteria?: Criteria } {
  const equal: Record<string, string> = {};
  if (person) equal['UserId'] = person;
  if (action) equal['Action'] = action;
  if (type) equal['RecordType'] = type;
  const limits: Criteria[] = [];
  if (from) limits.push([['Time'], '>=', startOf(from, zone)]);
  if (to) limits.push([['Time'], '<', startOf(dayAfter(to), zone)]);
  const criteria = limits.length === 2 ? [limits[0], 'and', limits[1]] : limits[0];
  return { ContainsText: q.trim(), EqualityFilter: equal, ...(criteria ? { Criteria: criteria } : {}) };
}
