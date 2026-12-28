/* What the list of orders asks for, and its address. Apart from `orders.ts`, so that the page of one order does not load it. */
import { allOf, type ListCriteria } from '@lozema/bridge/lists';
import type { FilterCondition, FilterField } from '@lozema/react/conditions';
import type { DateRule } from '@lozema/react/dynamic-dates';
import type { DescribedData } from '@lozema/react/metadata';
import { fieldsOf, NOTHING, toAddress, type Asked } from '../../Shared/conditions.ts';

const ASKED = ['OrderId', 'CustomerName', 'OrderDate', 'Status', 'Payment', 'LineCount', 'Total'];
export const orderFields = (list: DescribedData) => fieldsOf(list, ASKED);
/** What a person can include or leave out by. The server checks every name again. */
export const conditionFields = (list: DescribedData): FilterField[] =>
  fieldsOf(list, ['Payment', 'CustomerName', 'Total', 'LineCount']).map(({ id: name, title: text, kind: type, options: items }) => ({ name, text, type, items }));

/** The filters that stand above the list until a person chooses others. */
export const USUAL_FILTERS: readonly string[] = ['period', 'Payment'];
export const GROUPS = ['Status', 'Payment', 'CustomerName'];

/** `q` is what stands in the search field, and `asked` is what it means. */
export interface Filters {
  q: string;
  asked: Asked;
  status: string | null;
  /** Kept as a rule: "last 30 days" in a saved view gives new dates each day. */
  period: DateRule | null;
  /** Conditions on one field each. */
  where: readonly FilterCondition[];
  /** What the period and the conditions mean for the server. Asked for each request, because a period moves with the days. */
  criteria: (() => ListCriteria | undefined) | null;
  groups: string[];
}
export const NO_FILTERS: Filters = { q: '', asked: NOTHING, status: null, period: null, where: [], criteria: null, groups: [] };
/** Whether an address has a period or conditions. `readMore` of `orderConditions.ts` reads them: most pages open without. */
export const hasMore = (address: string): boolean => MORE.some(name => new URLSearchParams(address).has(name));
const MORE = ['from', 'to', 'period', 'where'];
/** Without `asked`, and without what `hasMore` tells of. */
export function readFilters(address: string, statuses: readonly string[]): Filters {
  const given = new URLSearchParams(address);
  const status = given.get('status');
  return { ...NO_FILTERS, q: given.get('q') ?? '', status: status && statuses.includes(status) ? status : null, groups: [...new Set(given.get('groups')?.split(','))].filter(group => GROUPS.includes(group)) };
}

/** Fixed days stand in the address as days, so the links from before still work. */
export function writeFilters({ q, status, period, where, groups }: Filters): string {
  const days = period?.kind === 'between' ? { from: period.from, to: period.to } : period?.kind === 'since' ? { from: period.date } : period?.kind === 'until' ? { to: period.date } : { period: period && JSON.stringify(period) };
  return toAddress({ q, status, ...days, where: where.length ? JSON.stringify(where) : null, groups: groups.join(',') });
}

/** An address as this page writes it, for a view that was saved long ago. */
export function tidied(address: string, statuses: readonly string[]): string {
  const [given, tidy] = [address, writeFilters(readFilters(address, statuses))].map(one => new URLSearchParams(one)) as [URLSearchParams, URLSearchParams];
  for (const name of MORE) for (const value of given.getAll(name)) tidy.set(name, value);
  return `?${tidy}`;
}

export function toRequest({ asked, status, criteria: more }: Filters): { ContainsText: string; EqualityFilter: Record<string, string>; Criteria?: ListCriteria } {
  const criteria = allOf([more?.(), asked.criteria]);
  return { ContainsText: asked.text, EqualityFilter: status ? { Status: status } : {}, ...(criteria ? { Criteria: criteria } : {}) };
}
