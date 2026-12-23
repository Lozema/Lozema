import { allOf, toCriteria, type FieldKind, type ListCriteria } from '@lozema/bridge/lists';
import type { Tone } from '@lozema/react';
import { fieldsOf, NOTHING, type Asked } from '../../Shared/conditions.ts';
import { daysAsCriteria, isDay, toAddress } from '../../Shared/days.ts';
import type { ViewsData } from '../../Shared/views.ts';

export interface OrderLine { OrderLineId: number; ProductId?: number; ProductArabicName?: string; ProductEnglishName?: string; Quantity: number; Price: number; Shipped?: number; Cancelled?: number; Reserved?: number; Returned?: number }
export interface Order {
  OrderId: number;
  CustomerName: string;
  CustomerEmail?: string;
  CustomerLanguage?: string;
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
export interface PageData { OrderId?: number; Statuses: Record<string, string>; Payments: Record<string, string>; Languages: Record<string, string>; MayChange: boolean; MayEdit: boolean; MayCancel: boolean; MayReturn: boolean; MayApproveReturns: boolean; ReturnStatuses: Record<string, string>; Views?: ViewsData }

/** In the language of the page. An order keeps its lines when a product is deleted. */
export const productName = (line: OrderLine, language: string): string | undefined => (language === 'en' ? line.ProductEnglishName : null) ?? line.ProductArabicName;

export const CURRENCY = 'SAR';
export const TONES: Record<string, Tone> = { new: 'neutral', confirmed: 'info', packing: 'warning', shipped: 'info', done: 'success', cancelled: 'neutral' };
export const STEPS = ['new', 'confirmed', 'packing', 'shipped', 'done'];

/** What the services of an order answer: the order and everything that happened to its goods. */
export interface Part { OrderLineId: number; Quantity: number; Sellable?: number }
export interface Shipment { ShipmentId: number; WarehouseId: number; ShippedDate: string; ShippedBy?: string; DeliveredDate?: string; DeliveredBy?: string; Lines: Part[] }
export interface Return { ReturnId: number; WarehouseId: number; Status: string; Reason?: string; InsertDate: string; DecidedDate?: string; DecidedBy?: string; Lines: Part[] }
export interface Warehouse { WarehouseId: number; ArabicName: string; EnglishName?: string; IsDefault: boolean; IsActive: boolean }
export interface OrderState { Order: Order; Reservations: { OrderLineId: number; WarehouseId: number; Quantity: number }[]; Shipments: Shipment[]; Returns: Return[]; Warehouses: Warehouse[] }

/** One line in a dialog that asks for quantities. */
export interface Choice { line: OrderLine; most: number }
const sumOf = (parts: readonly { Quantity: number }[]): number => parts.reduce((sum, part) => sum + part.Quantity, 0);
const choices = ({ Order: { Lines = [] } }: OrderState, most: (line: OrderLine) => number): Choice[] => Lines.map(line => ({ line, most: most(line) })).filter(one => one.most > 0);

/** Neither shipped nor cancelled. */
export const openOf = (line: OrderLine): number => line.Quantity - (line.Shipped ?? 0) - (line.Cancelled ?? 0);
export const reservedIn = (state: OrderState, warehouse: number): Choice[] =>
  choices(state, line => sumOf(state.Reservations.filter(one => one.OrderLineId === line.OrderLineId && one.WarehouseId === warehouse)));
/** Where something of the order waits, in the order of the server: the default one first. */
export const shipsFrom = (state: OrderState): Warehouse[] => state.Warehouses.filter(one => state.Reservations.some(held => held.WarehouseId === one.WarehouseId));
export const cancellable = (state: OrderState): Choice[] => (['new', 'confirmed', 'packing'].includes(state.Order.Status) ? choices(state, openOf) : []);
/** Shipped and not on a return that counts. A refused one does not. */
export const returnable = (state: OrderState): Choice[] => choices(state, line => (line.Shipped ?? 0) - (line.Returned ?? 0));
/** Only an order from before the reservations can have such a part. */
export const isShort = ({ Order: { Status, Lines = [] }, Reservations }: OrderState): boolean =>
  (Status === 'confirmed' || Status === 'packing') && Lines.reduce((sum, line) => sum + openOf(line), 0) > sumOf(Reservations);
/** The state before, as long as nothing has left the house. */
export const stepBefore = ({ Order: { Status, Lines = [] } }: OrderState): string | null =>
  (Status === 'confirmed' || Status === 'packing') && Lines.every(line => openOf(line) === line.Quantity) ? STEPS[STEPS.indexOf(Status) - 1]! : null;

/** Added in the smallest unit of money, so that no part of a cent is made up. */
const cents = (amount: number): number => Math.round(amount * 100);
export const lineTotal = (line: OrderLine): number => (cents(line.Price) * line.Quantity) / 100;
export function sums(order: Order): { net: number; tax: number; total: number } {
  const net = (order.Lines ?? []).reduce((sum, line) => sum + cents(lineTotal(line)), 0);
  return { net: net / 100, tax: (cents(order.Total) - net) / 100, total: order.Total };
}

/** One product of a draft. The price is the one that was agreed when it was added. */
export interface DraftLine { ProductId: number; ArabicName: string; EnglishName?: string | undefined; Price: number; TaxRate: number; Available: number; Quantity: number | null }
export interface DraftForm { CustomerName: string; CustomerEmail: string; CustomerLanguage: string; Payment: string | null; Lines: DraftLine[] }
type Sold = Pick<DraftLine, 'ProductId' | 'ArabicName' | 'EnglishName' | 'Price' | 'TaxRate' | 'Available'>;

/** The same sum as the server: the tax of each line is rounded by itself. A line without a quantity counts nothing. */
export function draftSums(lines: readonly DraftLine[]): { net: number; tax: number; total: number } {
  let [net, tax] = [0, 0];
  for (const { Price, TaxRate, Quantity } of lines) {
    const amount = cents(Price) * (Quantity ?? 0);
    net += amount;
    tax += Math.round((amount * TaxRate) / 100);
  }
  return { net: net / 100, tax: tax / 100, total: (net + tax) / 100 };
}
/** What was chosen, with the quantity and the price of those that were there before. */
export const withChosen = (lines: readonly DraftLine[], chosen: readonly Sold[]): DraftLine[] =>
  chosen.map(({ ProductId, ArabicName, EnglishName, Price, TaxRate, Available }) => lines.find(line => line.ProductId === ProductId) ?? { ProductId, ArabicName, EnglishName, Price, TaxRate, Available, Quantity: 1 });
/** A stored draft with what is known of its products now. A product that was deleted or cancelled is not in it, and one that stands there twice is one line. */
export function draftOf(order: Order, products: readonly Sold[]): DraftForm {
  const lines: DraftLine[] = [];
  for (const line of order.Lines ?? []) {
    const Quantity = openOf(line);
    if (!Quantity) continue;
    const product = products.find(one => one.ProductId === line.ProductId);
    const same = lines.find(one => one.ProductId === line.ProductId);
    if (same) same.Quantity = (same.Quantity ?? 0) + Quantity;
    else if (product) lines.push({ ...withChosen([], [product])[0]!, Price: line.Price, Quantity });
  }
  return { CustomerName: order.CustomerName, CustomerEmail: order.CustomerEmail ?? '', CustomerLanguage: order.CustomerLanguage ?? 'ar', Payment: order.Payment, Lines: lines };
}

const KINDS: Record<string, FieldKind> = { OrderId: 'number', CustomerName: 'text', OrderDate: 'moment', Status: 'choice', Payment: 'choice', LineCount: 'number', Total: 'number' };
export const orderFields = (title: (field: string) => string, { Statuses, Payments }: Pick<PageData, 'Statuses' | 'Payments'>) => fieldsOf(KINDS, title, { Status: Statuses, Payment: Payments });
export const GROUPS = ['Status', 'Payment', 'CustomerName'];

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
