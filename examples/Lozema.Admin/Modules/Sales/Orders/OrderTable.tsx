/** @jsxImportSource react */
import type { DescribedData } from '@lozema/react/metadata';
import { SimpleTable } from '@lozema/react/simple-table';
import { describedColumns } from '@lozema/react/smart-data';
import { reader, say } from '../../Shared/page.tsx';
import type { Order } from './orders.ts';

const SHOWN = ['OrderId', 'CustomerName', 'OrderDate', 'Status', 'Payment', 'Total'];

/** Some orders to look at, without the tools of the list. Names, formats and colors come from `OrderRow` in C#. */
export default function OrderTable({ orders, list }: { orders: readonly Order[]; list: DescribedData }) {
  return <SimpleTable label={say('Site.Orders.Title')} rows={orders} columns={describedColumns<Order>(list, reader, { names: SHOWN, href: order => `../orders/${order.OrderId}` })} rowId={order => String(order.OrderId)} rowName={order => String(order.OrderId)} />;
}
