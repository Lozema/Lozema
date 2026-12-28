import type { ListCriteria } from '@lozema/bridge/lists';
import type { DescribedData } from '@lozema/react/metadata';
import { fieldsOf, NOTHING, toAddress, type Asked } from '../../Shared/conditions.ts';
import { nameIn, type Category, type PageData } from './products.ts';

/* What the list can be asked for. Apart, so that the page of one product does not load it. */
const ASKED = ['Code', 'ArabicName', 'EnglishName', 'CategoryId', 'Price', 'Available', 'Reserved', 'Stock', 'StockState', 'Status', 'LastChanged'];
export const productFields = (list: DescribedData, categories: readonly Category[], language: string, titles?: Record<string, string>) =>
  fieldsOf(list, ASKED, { CategoryId: Object.fromEntries(categories.map(one => [one.CategoryId, nameIn(language, one)])) }, titles);
/** Named by the key of the column, because a shared view is read in both languages. */
export const GROUPS = ['CategoryId', 'Status', 'StockState'];

/** `q` is what stands in the search field, and `asked` is what it means. */
export interface Filters { q: string; asked: Asked; category: string | null; status: string | null; stock: string | null; marks: string | null; groups: string[] }
export const NO_FILTERS: Filters = { q: '', asked: NOTHING, category: null, status: null, stock: null, marks: null, groups: [] };
/** Without `asked`, which needs the reader of conditions. */
export function readFilters(address: string, { Statuses, StockStates }: Pick<PageData, 'Statuses' | 'StockStates'>): Filters {
  const given = new URLSearchParams(address);
  const one = (name: string, known: Record<string, string>) => { const value = given.get(name); return value && Object.hasOwn(known, value) ? value : null; };
  const category = given.get('category');
  return { q: given.get('q') ?? '', asked: NOTHING, category: category && /^\d{1,9}$/.test(category) ? category : null, status: one('status', Statuses), stock: one('stock', StockStates), marks: one('marks', { flag: '', favorite: '' }), groups: [...new Set(given.get('groups')?.split(','))].filter(group => GROUPS.includes(group)) };
}
export const writeFilters = ({ q, category, status, stock, marks, groups }: Filters): string => toAddress({ q, category, status, stock, marks, groups: groups.join(',') });

export function toRequest({ asked, category, status, stock, marks }: Filters): { ContainsText: string; EqualityFilter: Record<string, string | number>; Criteria?: ListCriteria } {
  const criteria = asked.criteria;
  return { ContainsText: asked.text, ...(criteria ? { Criteria: criteria } : {}), EqualityFilter: { ...(category ? { CategoryId: Number(category) } : {}), ...(status ? { Status: status } : {}), ...(stock ? { StockState: stock } : {}), ...(marks ? { Marks: marks } : {}) } };
}
