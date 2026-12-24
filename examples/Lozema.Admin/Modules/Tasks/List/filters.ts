import { readQuery, writeQuery, type GridField } from '@lozema/react/grid-tools';
import { toAddress } from '../../Shared/days.ts';
import type { TaskView } from '../client.ts';

export const GROUPS = ['status', 'assignee', 'project', 'priority', 'due', 'team', 'milestone', 'tag'] as const;
export type GroupKey = (typeof GROUPS)[number];
const SORT = /^\w+( desc)?$/i;

/** What a list or a board shows, as it stands in the address. `q` goes to the server as it was typed. */
export interface Filters { q: string; project: string | null; group: GroupKey | null; sort: readonly string[] }
export const NO_FILTERS: Filters = { q: '', project: null, group: null, sort: [] };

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

/** The conditions that the search knows, for the suggestions while somebody types. The server reads them again and decides. */
export const searchFields = ({ Search }: Pick<TaskView, 'Search'>): GridField[] => Search.map(({ Name, Takes, IsFree }) => ({
  id: Name.Id, title: Name.Text, other: Name.Other, kind: 'choice', free: IsFree, options: Takes.map(({ Id, Text, Other }) => ({ value: Id, text: Text, other: Other })),
}));

/** The one value of a condition in the search field. Null when it has none, or several. */
export const valueIn = (q: string, field: string, fields: readonly GridField[]): string | null => {
  const found = readQuery(q, fields).filters.filter(one => one.field === field);
  return found.length === 1 && found[0]!.values.length === 1 ? found[0]!.values[0]! : null;
};
/** The search field with this condition in place of what it said about the same. */
export const withValue = (q: string, field: string, value: string | null, fields: readonly GridField[]): string => {
  const { text, filters } = readQuery(q, fields);
  return writeQuery({ text, filters: [...filters.filter(one => one.field !== field), ...(value ? [{ field, is: 'oneOf' as const, values: [value] }] : [])] }, fields);
};
