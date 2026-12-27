/** @jsxImportSource react */
import type { ListResponse, ServiceResponse } from '@serenity-is/corelib';
import { createRoot } from 'react-dom/client';
import { valuesOf } from '../../Shared/forms.ts';
import { ask, inPage, pageData } from '../../Shared/page.tsx';
import type { Product } from '../Products/products.ts';
import { linesOf } from './drafts.ts';
import type { DraftData, OrderState } from './orders.ts';

const page = pageData<DraftData>();
const readOrder = async () => {
  const stored = page.OrderId ? (await ask<OrderState & ServiceResponse>('Sales/Order/State', { OrderId: page.OrderId })).Order : null;
  const ids = (stored?.Lines ?? []).flatMap(line => line.ProductId ?? []);
  return { stored, products: ids.length ? (await ask<ListResponse<Product>>('Sales/Product/List', { EqualityFilter: { ProductId: ids } })).Entities ?? [] : [] };
};
/* The form comes at the same time as the order that it shows. */
const [{ default: DraftEditor }, { stored, products }] = await Promise.all([import('./DraftEditor.tsx'), readOrder()]);
/* An amount of nothing is an empty field. */
const amounts = stored ? { Discount: stored.Discount || null, Shipping: stored.Shipping || null } : {};
createRoot(document.getElementById('draft')!).render(inPage(
  <DraftEditor initial={{ ...valuesOf(page.Form, stored), ...amounts }} initialLines={stored ? linesOf(stored, products) : []} version={stored?.Version} hasDeleted={stored?.Lines?.some(line => !line.ProductId) ?? false} />,
));
