import type { ListCriteria } from '@lozema/bridge/lists';
import { daysAsCriteria, isDay, toAddress } from '../Shared/days.ts';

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
  const day = (name: string) => (isDay(given.get(name)) ? given.get(name) : null);
  return { q: given.get('q') ?? '', person: /^\d+$/.test(given.get('person') ?? '') ? given.get('person') : null, action: given.get('action') || null, type: given.get('type') || null, from: day('from'), to: day('to') };
}
export const writeFilters = (filters: Filters): string => toAddress({ ...filters });

/** What the list service takes. Both days are included. */
export function toRequest({ q, person, action, type, from, to }: Filters, zone: string): { ContainsText: string; EqualityFilter: Record<string, string>; Criteria?: ListCriteria } {
  const equal: Record<string, string> = {};
  if (person) equal['UserId'] = person;
  if (action) equal['Action'] = action;
  if (type) equal['RecordType'] = type;
  const criteria = daysAsCriteria('Time', from, to, zone);
  return { ContainsText: q.trim(), EqualityFilter: equal, ...(criteria ? { Criteria: criteria } : {}) };
}
