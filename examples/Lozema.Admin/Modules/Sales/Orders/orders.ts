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
  /** With discount, tax and shipping. */
  Total: number;
  /** Of the whole order, before tax. Only in a single order, not in a list, like the three below. */
  Discount?: number;
  /** Tax included. */
  Shipping?: number;
  CustomerEmail?: string;
  CustomerLanguage?: string;
  LineCount?: number;
  Version: number;
  Lines?: OrderLine[];
}
/** OrderPageModel of the server. */
export interface PageData extends MoneyRights { OrderId?: number; Statuses: Record<string, string>; MoneyKinds: Record<string, string>; Languages: Record<string, string>; MayChange: boolean; MayEdit: boolean; MayCancel: boolean; MayReturn: boolean; MayApproveReturns: boolean; ReturnStatuses: Record<string, string>; Views?: ViewsData }
/** For the page of an order and the list of refunds. */
export interface MoneyRights { MayRecordPayments: boolean; MayApproveRefunds: boolean; MayCompleteRefunds: boolean; Payments: Record<string, string>; RefundStatuses: Record<string, string> }

/** In the language of the page. An order keeps its lines when a product is deleted. */
export const productName = (line: OrderLine, language: string): string | undefined => (language === 'en' ? line.ProductEnglishName : null) ?? line.ProductArabicName;

export const CURRENCY = 'SAR';
export const TONES: Record<string, Tone> = { new: 'neutral', confirmed: 'info', packing: 'warning', shipped: 'info', done: 'success', cancelled: 'neutral' };
export const STEPS = ['new', 'confirmed', 'packing', 'shipped', 'done'];

/** What the services of an order answer: the order and everything that happened to its goods. */
export interface Part { OrderLineId: number; Quantity: number; Sellable?: number; Damaged?: number }
export interface Shipment { ShipmentId: number; WarehouseId: number; ShippedDate: string; ShippedBy?: string; DeliveredDate?: string; DeliveredBy?: string; Lines: Part[] }
export interface Return { ReturnId: number; WarehouseId: number; Status: string; Reason?: string; InsertDate: string; DecidedDate?: string; DecidedBy?: string; Lines: Part[] }
export interface Warehouse { WarehouseId: number; ArabicName: string; EnglishName?: string; IsDefault: boolean; IsActive: boolean }
export interface OrderState { Order: Order; Reservations: { OrderLineId: number; WarehouseId: number; Quantity: number }[]; Shipments: Shipment[]; Returns: Return[]; Warehouses: Warehouse[]; Money: Money }

export interface MoneyEntry { Kind: string; Id: number; Time: string; Person?: string; Amount: number; Reason?: string; ReturnId?: number; Method?: string; Reference?: string }
export interface Payment { PaymentId: number; Method: string; Amount: number; PaidOn: string; Reference?: string; IsVoided: boolean }
export interface Refund {
  RefundId: number; Amount: number; Status: string; Reason?: string; RequestedDate: string; RequestedBy?: string; DecidedDate?: string; DecidedBy?: string; DecisionReason?: string;
  CompletedDate?: string; CompletedBy?: string; Method?: string; PaidOn?: string; Reference?: string;
  /** False when another person has to approve it, because this one asked for it. */
  MayDecide: boolean;
}
/** The server adds everything up. What each sum means stands in OrderMoney.cs. */
export interface Money {
  Original: number; Discount: number; Shipping: number; Cancelled: number; Returned: number; ShippingBack: number; Adjusted: number;
  Paid: number; Refunded: number; Requested: number; Approved: number; Outstanding: number; Unclaimed: number;
  /** The newest first. */
  History: MoneyEntry[]; Payments: Payment[]; Refunds: Refund[];
}
/** What a customer gets back for a cancellation or a return. `Refund` is the part of it that was paid already. */
export interface MoneyBack { Net: number; Discount: number; Tax: number; Shipping: number; Amount: number; Refund: number }
export const REFUND_TONES: Record<string, Tone> = { requested: 'warning', approved: 'info', refused: 'neutral', completed: 'success' };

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
/** What the total of an order is made of. */
export function sums(order: Order): { net: number; discount: number; tax: number; shipping: number; total: number } {
  const { Discount: discount = 0, Shipping: shipping = 0, Total: total, Lines = [] } = order;
  const net = Lines.reduce((sum, line) => sum + cents(lineTotal(line)), 0);
  return { net: net / 100, discount, tax: (cents(total) - net + cents(discount) - cents(shipping)) / 100, shipping, total };
}

/** One product of a draft. The price is the one that was agreed when it was added. */
export interface DraftLine { ProductId: number; ArabicName: string; EnglishName?: string | undefined; Price: number; TaxRate: number; Available: number; Quantity: number | null }
export interface DraftForm { CustomerName: string; CustomerEmail: string; CustomerLanguage: string; Payment: string | null; Lines: DraftLine[]; Discount: number | null; Shipping: number | null }
type Sold = Pick<DraftLine, 'ProductId' | 'ArabicName' | 'EnglishName' | 'Price' | 'TaxRate' | 'Available'>;

/** `amount * part / whole`, rounded to a full cent. As whole numbers, because the product can be larger than a number keeps exactly. */
const share = (amount: number, part: number, whole: number): number => (whole ? Number((2n * BigInt(amount) * BigInt(part) + BigInt(whole)) / (2n * BigInt(whole))) : 0);
/** The same sum as OrderDrafts.Amounts on the server: each line carries its part of the discount, and the tax of what is left is rounded line by line. */
export function draftSums(lines: readonly DraftLine[], discount: number | null = 0, shipping: number | null = 0): { net: number; discount: number; tax: number; shipping: number; total: number } {
  const amounts = lines.map(line => cents(line.Price) * (line.Quantity ?? 0));
  const net = amounts.reduce((sum, amount) => sum + amount, 0);
  const off = Math.min(cents(discount ?? 0), net);
  const extra = cents(shipping ?? 0);
  let [until, given, tax] = [0, 0, 0];
  lines.forEach(({ TaxRate }, at) => {
    until += amounts[at]!;
    const part = share(off, until, net) - given;
    given += part;
    tax += Math.round(((amounts[at]! - part) * TaxRate) / 100);
  });
  return { net: net / 100, discount: off / 100, tax: tax / 100, shipping: extra / 100, total: (net - off + tax + extra) / 100 };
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
  return {
    CustomerName: order.CustomerName, CustomerEmail: order.CustomerEmail ?? '', CustomerLanguage: order.CustomerLanguage ?? 'ar', Payment: order.Payment, Lines: lines,
    Discount: order.Discount || null, Shipping: order.Shipping || null,
  };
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
