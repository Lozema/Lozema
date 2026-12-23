import type { ServiceResponse } from '@serenity-is/corelib';

export interface Figures { Orders: number; Total: number; Average: number }
export interface Point { FirstDay: string; LastDay: string }
export interface SalesResponse extends ServiceResponse { Current: Figures; Previous: Figures; Points: Point[] }
export interface CategorySales { CategoryId: number; ArabicName: string; EnglishName?: string; Total: number }
/** DashboardPageModel of the server. */
export interface PageData { OrderStatuses: Record<string, string>; StockStates: Record<string, string>; MaySeeOrders: boolean; MaySeeProducts: boolean }

export const PERIODS = ['7', '30', '90', '365'] as const;
export type Period = (typeof PERIODS)[number];
export const readPeriod = (address: string): Period => PERIODS.find(period => period === new URLSearchParams(address).get('days')) ?? '30';

/** By how much it grew, as a share. Nothing can be said when there was nothing before. */
export const growth = (now: number, before: number): number | null => (before > 0 ? (now - before) / before : null);

/** The orders that the figures count, in the list of orders. */
export const ordersOf = (points: readonly Point[]): string => (points.length ? `orders?${new URLSearchParams({ from: points[0]!.FirstDay.slice(0, 10), to: points.at(-1)!.LastDay.slice(0, 10) })}` : 'orders');
