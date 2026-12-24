export const GROUPS = ['status', 'assignee', 'project', 'priority', 'due', 'team', 'milestone', 'tag'] as const;
export type GroupKey = (typeof GROUPS)[number];
const SORT = /^\w+( desc)?$/i;

/** What a list or a board shows, as it stands in the address. `q` goes to the server as it was typed. */
export interface Filters { q: string; project: string | null; group: GroupKey | null; sort: readonly string[] }
export const NO_FILTERS: Filters = { q: '', project: null, group: null, sort: [] };

/** Filters as the end of an address, without the empty ones. The function of the same name in Shared/days.ts would bring the reading of days into the pages of the tasks. */
export function toAddress(filters: Record<string, string | null>): string {
  const set = Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return set.length ? `?${new URLSearchParams(set)}` : '';
}

export function readFilters(address: string): Filters {
  const given = new URLSearchParams(address);
  const [project, group] = [given.get('project'), given.get('group')];
  return {
    q: given.get('q') ?? '',
    project: project && /^\d{1,9}$/.test(project) ? project : null,
    group: GROUPS.find(one => one === group) ?? null,
    sort: (given.get('sort') ?? '').split(',').filter(one => SORT.test(one)),
  };
}
export const writeFilters = ({ q, project, group, sort }: Filters): string => toAddress({ q, project, group, sort: sort.join(',') });
