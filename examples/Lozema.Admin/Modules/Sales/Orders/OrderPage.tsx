/** @jsxImportSource react */
import { Toasts } from '@lozema/react';
import { createRoot } from 'react-dom/client';
import { inPage, pageData } from '../../Shared/page.tsx';
import type { PageData } from './orders.ts';
import { OrderView, readOrder } from './OrderView.tsx';

const { OrderId } = pageData<PageData>();
createRoot(document.getElementById('order')!).render(inPage(<><OrderView initial={await readOrder(OrderId!)} /><Toasts /></>));
