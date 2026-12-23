import type { Tone } from '@lozema/react';
import type { IconName } from '@lozema/core';
import { toAddress } from '../../Shared/days.ts';
import type { ViewsData } from '../../Shared/views.ts';

export interface Product {
  ProductId: number;
  Code: string;
  ArabicName: string;
  EnglishName?: string;
  CategoryId: number;
  CategoryArabicName?: string;
  CategoryEnglishName?: string;
  Status: string;
  /** Before tax. */
  Price: number;
  Cost?: number;
  TaxRate: number;
  Stock: number;
  LowStockLimit?: number;
  StockState: string;
  AvailableSince?: string;
  Note?: string;
  LastChanged: string;
  LastChangedBy?: string;
  Version?: number;
}
export interface Category { CategoryId: number; ArabicName: string; EnglishName?: string }
export interface StatusChange { ProductId: number; Status: string; WasStatus?: string }
export interface Failure { ProductId: number; Code?: string; ArabicName?: string; EnglishName?: string; Message: string }
/** ProductPageModel of the server. */
export interface PageData { Statuses: Record<string, string>; StockStates: Record<string, string>; MayEdit: boolean; MayPrice: boolean; MayStock: boolean; MayDelete: boolean; Views?: ViewsData }

export const CURRENCY = 'SAR';
export const STATUS_LOOK: Record<string, { tone: Tone; icon: IconName }> = { active: { tone: 'success', icon: 'check' }, draft: { tone: 'info', icon: 'edit' }, stopped: { tone: 'neutral', icon: 'stop' } };
/** Enough stock needs no mark. */
export const STOCK_LOOK: Record<string, { tone: Tone; icon: IconName }> = { low: { tone: 'warning', icon: 'alert' }, out: { tone: 'danger', icon: 'info' } };

/** Without an English name the Arabic one is shown. */
export const nameIn = (language: string, one: { ArabicName?: string | undefined; EnglishName?: string | undefined }): string => (language === 'en' ? one.EnglishName : undefined) ?? one.ArabicName ?? '';

export interface Filters { q: string; category: string | null; status: string | null; stock: string | null }
export const NO_FILTERS: Filters = { q: '', category: null, status: null, stock: null };
export function readFilters(address: string, { Statuses, StockStates }: Pick<PageData, 'Statuses' | 'StockStates'>): Filters {
  const given = new URLSearchParams(address);
  const one = (name: string, known: Record<string, string>) => { const value = given.get(name); return value && Object.hasOwn(known, value) ? value : null; };
  const category = given.get('category');
  return { q: given.get('q') ?? '', category: category && /^\d{1,9}$/.test(category) ? category : null, status: one('status', Statuses), stock: one('stock', StockStates) };
}
export const writeFilters = (filters: Filters): string => toAddress({ ...filters });

export const toRequest = ({ q, category, status, stock }: Filters): { ContainsText: string; EqualityFilter: Record<string, string | number> } => ({
  ContainsText: q.trim(),
  EqualityFilter: { ...(category ? { CategoryId: Number(category) } : {}), ...(status ? { Status: status } : {}), ...(stock ? { StockState: stock } : {}) },
});

/** The server takes 100 products in one request. */
export const MOST = 100;
export const inParts = <Item,>(items: readonly Item[]): Item[][] => Array.from({ length: Math.ceil(items.length / MOST) }, (_, i) => items.slice(i * MOST, (i + 1) * MOST));

/** Sent back to undo a change. A product that somebody changed again since then is left alone. */
export const undoOf = (changes: readonly StatusChange[]): StatusChange[] => changes.map(({ ProductId, Status, WasStatus }) => ({ ProductId, Status: WasStatus!, WasStatus: Status }));
