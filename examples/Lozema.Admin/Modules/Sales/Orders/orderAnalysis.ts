/* What the page that analyses orders asks the server, and its address. */
import type { FilterField } from '@lozema/react/conditions';
import { resolveRange } from '@lozema/react/dynamic-dates';
import type { ServiceResponse } from '@serenity-is/corelib';
import { withMeaning } from './orderConditions.ts';
import { toRequest, writeFilters, type Filters } from './orderList.ts';

export interface OrderGroup { Id: string; Orders: number; Total: number }
export interface PartsResponse extends ServiceResponse { Parts: OrderGroup[]; All: number }
export interface Time { FirstDay: string; LastDay: string; Orders: number; Total: number }
export interface TimesResponse extends ServiceResponse { Times: Time[] }
export interface SumResponse extends ServiceResponse { Orders: number; Total: number; Average?: number; Lines: number }

/** The filters that stand above the charts until a person chooses others. */
export const USUAL: readonly string[] = ['period', 'status', 'Payment'];
/** What the address keeps besides the filters: how they are drawn, and which ones stand there. */
export interface Look { look: 'charts' | 'fields'; shown: readonly string[] }
export function readLook(address: string, known: readonly string[]): Look {
  const given = new URLSearchParams(address);
  const shown = given.get('shown')?.split(',').filter(id => known.includes(id));
  return { look: given.get('look') === 'fields' ? 'fields' : 'charts', shown: shown?.length ? shown : USUAL };
}

/** The address of the list with the same orders. */
export const listOf = (filters: Filters): string => `../orders${writeFilters(filters)}`;
export function addressOf(filters: Filters, { look, shown }: Look): string {
  const address = new URLSearchParams(writeFilters(filters));
  if (look === 'fields') address.set('look', look);
  if (shown.join() !== USUAL.join()) address.set('shown', shown.join());
  return address.size ? `?${address}` : '';
}

/** What a chart asks: every filter but its own, so that its other values stay there to be chosen. */
export const without = (filters: Filters, field: string, conditions: readonly FilterField[], zone: string): string =>
  JSON.stringify(toRequest(field === 'status' ? { ...filters, status: null } : { ...filters, ...withMeaning(filters.period, filters.where.filter(one => one.field !== field), conditions, zone) }));

/** A part of the time as the new period. It never reaches beyond the period that was already chosen. */
export function periodOf({ FirstDay, LastDay }: Time, period: Filters['period'], today: string): { kind: 'between'; from: string; to: string } {
  const { from, to } = period ? resolveRange(period, today) : { from: null, to: null };
  const [first, last] = [FirstDay.slice(0, 10), LastDay.slice(0, 10)];
  return { kind: 'between', from: from && from > first ? from : first, to: to && to < last ? to : last };
}

/** How long each part of the time is. */
export const unitOf = ([time]: readonly Time[]): 'Day' | 'Month' | 'Year' => {
  if (!time || time.FirstDay.slice(0, 10) === time.LastDay.slice(0, 10)) return 'Day';
  return time.FirstDay.slice(0, 7) === time.LastDay.slice(0, 7) ? 'Month' : 'Year';
};
/** The names below the columns: days as days, months with their year, and years. */
export function namesOf(times: readonly Time[], language: string): string[] {
  const unit = unitOf(times);
  if (unit === 'Day') return times.map(time => time.FirstDay.slice(0, 10));
  const name = new Intl.DateTimeFormat(`${language}-u-ca-gregory-nu-latn`, { year: 'numeric', ...(unit === 'Month' ? { month: 'short' } : {}), timeZone: 'UTC' });
  return times.map(time => name.format(new Date(time.FirstDay.slice(0, 10))));
}
