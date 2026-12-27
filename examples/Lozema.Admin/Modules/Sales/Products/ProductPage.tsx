/** @jsxImportSource react */
import type { ListResponse, RetrieveResponse } from '@serenity-is/corelib';
import { createRoot } from 'react-dom/client';
import { ask, inPage, pageData, reader } from '../../Shared/page.tsx';
import type { Category, EditorData, Product } from './products.ts';

const page = pageData<EditorData>();
const read = async (id: number) => (await ask<RetrieveResponse<Product>>('Sales/Product/Retrieve', { EntityId: id })).Entity!;

/* The form comes at the same time as what it shows, so nobody waits for it. */
const [{ default: ProductEditor }, { Entities: categories = [] }, initial] = await Promise.all([
  import('./ProductEditor.tsx'),
  ask<ListResponse<Category>>('Sales/Category/List', { Sort: [reader.language === 'en' ? 'EnglishName' : 'ArabicName'] }),
  page.ProductId === undefined ? null : read(page.ProductId),
]);
createRoot(document.getElementById('product')!).render(inPage(<ProductEditor page={page} initial={initial} categories={categories} read={read} />));
