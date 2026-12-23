import { toCriteria, type FieldKind, type ListCriteria } from '@lozema/bridge/lists';
import type { Tone } from '@lozema/react';
import type { IconName } from '@lozema/core';
import { fieldsOf, NOTHING, type Asked } from '../../Shared/conditions.ts';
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

const KINDS: Record<string, FieldKind> = { Code: 'text', ArabicName: 'text', EnglishName: 'text', CategoryId: 'key', Price: 'number', Stock: 'number', StockState: 'choice', Status: 'choice', LastChanged: 'moment' };
export const productFields = (title: (field: string) => string, { Statuses, StockStates }: Pick<PageData, 'Statuses' | 'StockStates'>, categories: readonly Category[], language: string) =>
  fieldsOf(KINDS, title, { Status: Statuses, StockState: StockStates, CategoryId: Object.fromEntries(categories.map(one => [one.CategoryId, nameIn(language, one)])) });
/** Named by the key of the column, because a shared view is read in both languages. */
export const GROUPS = ['CategoryId', 'Status', 'StockState'];

/** `q` is what stands in the search field, and `asked` is what it means. */
export interface Filters { q: string; asked: Asked; category: string | null; status: string | null; stock: string | null; groups: string[] }
export const NO_FILTERS: Filters = { q: '', asked: NOTHING, category: null, status: null, stock: null, groups: [] };
/** Without `asked`, which needs the reader of conditions. */
export function readFilters(address: string, { Statuses, StockStates }: Pick<PageData, 'Statuses' | 'StockStates'>): Filters {
  const given = new URLSearchParams(address);
  const one = (name: string, known: Record<string, string>) => { const value = given.get(name); return value && Object.hasOwn(known, value) ? value : null; };
  const category = given.get('category');
  return { q: given.get('q') ?? '', asked: NOTHING, category: category && /^\d{1,9}$/.test(category) ? category : null, status: one('status', Statuses), stock: one('stock', StockStates), groups: [...new Set(given.get('groups')?.split(','))].filter(group => GROUPS.includes(group)) };
}
export const writeFilters = ({ q, category, status, stock, groups }: Filters): string => toAddress({ q, category, status, stock, groups: groups.join(',') });

export function toRequest({ asked, category, status, stock }: Filters, zone: string): { ContainsText: string; EqualityFilter: Record<string, string | number>; Criteria?: ListCriteria } {
  const criteria = toCriteria(asked.filters, KINDS, zone);
  return { ContainsText: asked.text, ...(criteria ? { Criteria: criteria } : {}), EqualityFilter: { ...(category ? { CategoryId: Number(category) } : {}), ...(status ? { Status: status } : {}), ...(stock ? { StockState: stock } : {}) } };
}

/** The server takes 100 products in one request. */
export const MOST = 100;
export const inParts = <Item,>(items: readonly Item[]): Item[][] => Array.from({ length: Math.ceil(items.length / MOST) }, (_, i) => items.slice(i * MOST, (i + 1) * MOST));

/** Sent back to undo a change. A product that somebody changed again since then is left alone. */
export const undoOf = (changes: readonly StatusChange[]): StatusChange[] => changes.map(({ ProductId, Status, WasStatus }) => ({ ProductId, Status: WasStatus!, WasStatus: Status }));
