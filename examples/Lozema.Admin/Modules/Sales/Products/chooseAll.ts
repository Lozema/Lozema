import { ColumnSelection, type ListResponse } from '@serenity-is/corelib';
import { ask } from '../../Shared/page.tsx';
import type { ProductsGrid } from './ProductsGrid.tsx';
import type { Product } from './products.ts';

/** The most that one read of the list gives, and more is hardly meant to change at once. */
export const MOST_CHOSEN = 1000;

/** Every product of the search and the filters, on all pages. */
export const chooseAll = async (grid: ProductsGrid) => {
  const { Entities = [] } = await ask<ListResponse<Product>>('Sales/Product/List', { ...grid.exportRequest(), ColumnSelection: ColumnSelection.KeyOnly, Take: MOST_CHOSEN });
  grid.choose(Entities.map(product => product.ProductId));
};
