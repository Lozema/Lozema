/** @jsxImportSource react */
/* oxlint-disable react/no-unstable-nested-components -- the cells of a table are functions that return a part of a row, not components */
import { formatMoney } from '@lozema/core';
import { Badge } from '@lozema/react';
import { SimpleTable, type TableColumn } from '@lozema/react/simple-table';
import { momentText, reader, say } from '../../Shared/page.tsx';
import { CURRENCY, type Order, type PageData } from './orders.ts';

interface Props { orders: readonly Order[]; names: Pick<PageData, 'Statuses' | 'Payments' | 'Tones'> }
const title = (field: string) => say(`Db.Sales.Order.${field}`);
const columnsOf = ({ Statuses, Payments, Tones }: Props['names']): TableColumn<Order>[] => [
  { id: 'OrderId', title: title('OrderId'), cell: order => <a href={`../orders/${order.OrderId}`}><bdi className="lz-num">{order.OrderId}</bdi></a> },
  { id: 'CustomerName', title: title('CustomerName'), cell: order => <bdi>{order.CustomerName}</bdi> },
  { id: 'OrderDate', title: title('OrderDate'), cell: order => <span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span> },
  { id: 'Status', title: title('Status'), cell: order => <Badge tone={Tones.Statuses[order.Status]}>{Statuses[order.Status] ?? order.Status}</Badge> },
  { id: 'Payment', title: title('Payment'), cell: order => Payments[order.Payment] ?? order.Payment },
  { id: 'Total', title: title('Total'), number: true, cell: order => <bdi className="lz-num">{formatMoney(order.Total, CURRENCY, reader)}</bdi> },
];

/** Some orders to look at, without the tools of the list. */
export default function OrderTable({ orders, names }: Props) {
  return <SimpleTable label={say('Site.Orders.Title')} rows={orders} columns={columnsOf(names)} rowId={order => String(order.OrderId)} rowName={order => String(order.OrderId)} />;
}
