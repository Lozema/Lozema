/* Stands for the server of a smart list in the examples. */
import type { Language } from '@lozema/core';
import type { DescribedData, SmartAnswer, SmartRequest } from '@lozema/react/smart-data';

type T = (ar: string, en: string) => string;
export interface Product {
  Id: number;
  Name: string;
  Group: string;
  State: number;
  Price: number;
  Stock: number;
  Since: string;
  Online: boolean;
}

/** What `/api/metadata/v1/lists/Shop.Product` gives, for a person who may see all of it. */
export const productList = (t: T): DescribedData => ({
  version: 1, key: 'Shop.Product', label: t('المنتجات', 'Products'), idField: 'Id', nameField: 'Name', rights: { create: true, change: true, remove: false },
  fields: [
    { name: 'Name', label: t('المنتج', 'Product'), kind: 'text', sortable: true, filterable: true },
    { name: 'Group', label: t('المجموعة', 'Group'), kind: 'choice', sortable: true, filterable: true, filterFirst: true },
    { name: 'State', label: t('الحالة', 'State'), kind: 'choice', sortable: true, filterable: true, filterFirst: true, choices: [{ value: 1, text: t('متاح', 'On sale'), tone: 'success' }, { value: 2, text: t('مسودة', 'Draft') }, { value: 3, text: t('متوقف', 'Stopped'), tone: 'danger' }] },
    { name: 'Price', label: t('السعر', 'Price'), kind: 'number', decimals: 2, currency: 'SAR', measures: ['average'], sortable: true, filterable: true },
    { name: 'Stock', label: t('المخزون', 'Stock'), kind: 'number', decimals: 0, measures: ['sum', 'average'], sortable: true, filterable: true },
    { name: 'Since', label: t('يُباع منذ', 'Sold since'), kind: 'date', sortable: true, sortOrder: -1, filterable: true },
    { name: 'Online', label: t('في المتجر', 'In the shop'), kind: 'yesNo', filterable: true },
  ],
});

/** The answers come later, as from a server. */
export const find = async (t: T, request: SmartRequest, language: Language): Promise<SmartAnswer<Product>> => { const { answer, productRows } = await import('./answer'); return answer(productRows(t), request, language); };
