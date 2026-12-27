import type { DescribedData } from '@lozema/react/metadata';
import type { Tone } from '@lozema/react';
import type { ViewsData } from '../../Shared/views.ts';
import type { Money, MoneyRights } from './money.ts';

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
  /** Of the whole order, before tax. Only in a single order, not in a list. */
  Discount?: number;
  /** Tax included. */
  Shipping?: number;
  LineCount?: number;
  Version: number;
  Lines?: OrderLine[];
}
/** OrderPageModel of the server. */
export interface PageData extends MoneyRights { OrderId?: number; List?: DescribedData; Tones: Record<'Statuses' | 'ReturnStatuses' | 'RefundStatuses', Record<string, Tone>>; Statuses: Record<string, string>; MoneyKinds: Record<string, string>; Languages: Record<string, string>; MayChange: boolean; MayEdit: boolean; MayCancel: boolean; MayReturn: boolean; MayApproveReturns: boolean; ReturnStatuses: Record<string, string>; Views?: ViewsData }
/** The same model for the page of a draft. */
export interface DraftData extends PageData { Form: DescribedData }
/** In the language of the page. An order keeps its lines when a product is deleted. */
export const productName = (line: OrderLine, language: string): string | undefined => (language === 'en' ? line.ProductEnglishName : null) ?? line.ProductArabicName;

export { CURRENCY } from '../currency.ts';
export const STEPS = ['new', 'confirmed', 'packing', 'shipped', 'done'];

/** What the services of an order answer: the order and everything that happened to its goods. */
export interface Part { OrderLineId: number; Quantity: number; Sellable?: number; Damaged?: number }
export interface Shipment { ShipmentId: number; WarehouseId: number; ShippedDate: string; ShippedBy?: string; DeliveredDate?: string; DeliveredBy?: string; Lines: Part[] }
export interface Return { ReturnId: number; WarehouseId: number; Status: string; Reason?: string; InsertDate: string; DecidedDate?: string; DecidedBy?: string; Lines: Part[] }
export interface Warehouse { WarehouseId: number; ArabicName: string; EnglishName?: string; IsDefault: boolean; IsActive: boolean }
export interface OrderState { Order: Order; Reservations: { OrderLineId: number; WarehouseId: number; Quantity: number }[]; Shipments: Shipment[]; Returns: Return[]; Warehouses: Warehouse[]; Money: Money }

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
export const cents = (amount: number): number => Math.round(amount * 100);
export const lineTotal = (line: OrderLine): number => (cents(line.Price) * line.Quantity) / 100;
