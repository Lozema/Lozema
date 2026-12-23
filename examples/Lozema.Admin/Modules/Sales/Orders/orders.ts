import type { Tone } from '@lozema/react';
import { daysAsCriteria, isDay, toAddress, type Criteria } from '../../Shared/days.ts';

export interface OrderLine { OrderLineId: number; ProductId?: number; ProductArabicName?: string; ProductEnglishName?: string; Quantity: number; Price: number; StockTaken?: number }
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
export interface PageData { OrderId?: number; Statuses: Record<string, string>; Payments: Record<string, string>; MayChange: boolean; MayCancel: boolean }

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

export interface Filters { q: string; status: string | null; from: string | null; to: string | null }
export const NO_FILTERS: Filters = { q: '', status: null, from: null, to: null };
export function readFilters(address: string, statuses: readonly string[]): Filters {
  const given = new URLSearchParams(address);
  const [status, from, to] = [given.get('status'), given.get('from'), given.get('to')];
  return { q: given.get('q') ?? '', status: status && statuses.includes(status) ? status : null, from: isDay(from) ? from : null, to: isDay(to) ? to : null };
}
export const writeFilters = (filters: Filters): string => toAddress({ ...filters });

export function toRequest({ q, status, from, to }: Filters, zone: string): { ContainsText: string; EqualityFilter: Record<string, string>; Criteria?: Criteria } {
  const criteria = daysAsCriteria('OrderDate', from, to, zone);
  return { ContainsText: q.trim(), EqualityFilter: status ? { Status: status } : {}, ...(criteria ? { Criteria: criteria } : {}) };
}
