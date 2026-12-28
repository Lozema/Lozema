import { fromMoment } from '@lozema/core';
import type { ActivityEntry } from '../content/ActivityFeed';
import type { DateRule } from '../dynamic-dates/read';

export interface TimelineEntry extends ActivityEntry {
  /** The id of its kind. */
  kind?: string | undefined;
}
export interface TimelineKind {
  id: string;
  /** Such as "Price" or "Delivery". */
  text: string;
  /** For entries of this kind that have no person and no icon of their own. */
  icon?: ActivityEntry['icon'];
}
export type TimelineGrouping = 'day' | 'month' | 'kind' | 'none';
/** What the person looks for. It holds plain values, so a page can keep it in its address and send it to the server. */
export interface TimelineQuery {
  search: string;
  /** The ids of the chosen kinds. An empty list is all of them. */
  kinds: readonly string[];
  /** The rule of a period. The server works out its days, so "this week" stays this week. */
  period: DateRule | null;
}

export const isSearched = ({ search, kinds, period }: TimelineQuery): boolean => search.trim() !== '' || kinds.length > 0 || period !== null;

export interface EntryGroup {
  /** A day, the first day of a month, or the id of a kind. Empty for entries of no known kind. */
  id: string;
  entries: TimelineEntry[];
}
/** The entries keep their order. Groups stand in the order of their first entry, kinds in the order of `kinds`, with the rest at the end. */
export const groupEntries = (entries: readonly TimelineEntry[], by: Exclude<TimelineGrouping, 'none'>, kinds: readonly TimelineKind[], zone: string): EntryGroup[] => {
  const groups = new Map<string, TimelineEntry[]>(by === 'kind' ? [...kinds.map(({ id }) => [id, []] as [string, TimelineEntry[]]), ['', []]] : []);
  for (const entry of entries) {
    const day = by === 'kind' ? '' : fromMoment(entry.time, zone).date;
    const id = by === 'day' ? day : by === 'month' ? `${day.slice(0, 7)}-01` : groups.has(entry.kind ?? '') ? entry.kind ?? '' : '';
    const own = groups.get(id);
    if (own) own.push(entry);
    else groups.set(id, [entry]);
  }
  return [...groups].filter(([, own]) => own.length > 0).map(([id, own]) => ({ id, entries: own }));
};
