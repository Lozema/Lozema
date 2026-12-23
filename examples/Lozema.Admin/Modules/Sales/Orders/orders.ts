import { allOf, toCriteria, type FieldKind, type ListCriteria } from '@lozema/bridge/lists';
import type { Tone } from '@lozema/react';
import type { GridField, GridQuery, readQuery } from '@lozema/react/grid-tools';
import { daysAsCriteria, isDay, toAddress } from '../../Shared/days.ts';
import type { ViewsData } from '../../Shared/views.ts';

export interface OrderLine { OrderLineId: number; ProductId?: number; ProductArabicName?: string; ProductEnglishName?: string; Quantity: number; Price: number }
export interface Order {
  OrderId: number;
  CustomerName: string;
  OrderDate: string;
  Status: string;
  Payment: string;
  /** With tax. */
  Total: number;
  LineCount?: number;
  Version: number;
  Lines?: OrderLine[];
}
/** OrderPageModel of the server. */
export interface PageData { OrderId?: number; Statuses: Record<string, string>; Payments: Record<string, string>; MayChange: boolean; MayCancel: boolean; Views?: ViewsData }

/** In the language of the page. An order keeps its lines when a product is deleted. */
export const productName = (line: OrderLine, language: string): string | undefined => (language === 'en' ? line.ProductEnglishName : null) ?? line.ProductArabicName;

export const CURRENCY = 'SAR';
export const TONES: Record<string, Tone> = { new: 'info', packing: 'warning', shipped: 'info', done: 'success', cancelled: 'neutral' };
export const STEPS = ['new', 'packing', 'shipped', 'done'];
export const nextStep = (status: string): string | null => (STEPS.includes(status) ? (STEPS[STEPS.indexOf(status) + 1] ?? null) : null);
export const canCancel = (status: string): boolean => status === 'new' || status === 'packing';

/** Added in the smallest unit of money, so that no part of a cent is made up. */
const cents = (amount: number): number => Math.round(amount * 100);
export const lineTotal = (line: OrderLine): number => (cents(line.Price) * line.Quantity) / 100;
export function sums(order: Order): { net: number; tax: number; total: number } {
  const net = (order.Lines ?? []).reduce((sum, line) => sum + cents(lineTotal(line)), 0);
  return { net: net / 100, tax: (cents(order.Total) - net) / 100, total: order.Total };
}

const KINDS: Record<string, FieldKind> = { OrderId: 'number', CustomerName: 'text', OrderDate: 'moment', Status: 'choice', Payment: 'choice', LineCount: 'number', Total: 'number' };
/** What a typed condition can name. */
export function fieldsOf(title: (field: string) => string, { Statuses, Payments }: Pick<PageData, 'Statuses' | 'Payments'>): GridField[] {
  const options = (names: Record<string, string>) => Object.entries(names).map(([value, text]) => ({ value, text }));
  return Object.entries(KINDS).map(([id, kind]) => ({ id, title: title(id), kind: kind === 'moment' ? 'date' : kind, ...(id === 'Status' ? { options: options(Statuses) } : id === 'Payment' ? { options: options(Payments) } : {}) }));
}
export const GROUPS = ['Status', 'Payment', 'CustomerName'];

/** What the list is asked for: the words and the conditions of the search field. */
export type Asked = Pick<GridQuery, 'text' | 'filters'>;
const NOTHING: Asked = { text: '', filters: [] };
/** An address may hold a condition that nobody can read. Then the whole of it is searched for, so that the list never shows more than was asked. */
export const askedFor = (q: string, { problems, text, filters }: ReturnType<typeof readQuery>): Asked => (problems.length ? { text: q.trim(), filters: [] } : { text, filters });

/** `q` is what stands in the search field, and `asked` is what it means. */
export interface Filters { q: string; asked: Asked; status: string | null; from: string | null; to: string | null; groups: string[] }
export const NO_FILTERS: Filters = { q: '', asked: NOTHING, status: null, from: null, to: null, groups: [] };
/** Without `asked`, which needs the reader of conditions. */
export function readFilters(address: string, statuses: readonly string[]): Filters {
  const given = new URLSearchParams(address);
  const [status, from, to] = [given.get('status'), given.get('from'), given.get('to')];
  return {
    q: given.get('q') ?? '', asked: NOTHING, status: status && statuses.includes(status) ? status : null, from: isDay(from) ? from : null, to: isDay(to) ? to : null,
    groups: [...new Set(given.get('groups')?.split(','))].filter(group => GROUPS.includes(group)),
  };
}
export const writeFilters = ({ q, status, from, to, groups }: Filters): string => toAddress({ q, status, from, to, groups: groups.join(',') });

export function toRequest({ asked, status, from, to }: Filters, zone: string): { ContainsText: string; EqualityFilter: Record<string, string>; Criteria?: ListCriteria } {
  const criteria = allOf([daysAsCriteria('OrderDate', from, to, zone), toCriteria(asked.filters, KINDS, zone)]);
  return { ContainsText: asked.text, EqualityFilter: status ? { Status: status } : {}, ...(criteria ? { Criteria: criteria } : {}) };
}
