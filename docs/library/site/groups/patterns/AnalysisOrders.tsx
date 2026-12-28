/** @jsxImportSource react */
/* oxlint-disable react/no-unstable-nested-components -- the cells of a table are functions that return a part of a row, not components */
import { formatMoney } from '@lozema/core';
import { Badge, Button, DateText, EmptyState, useReader } from '@lozema/react';
import { Pager, SimpleTable } from '@lozema/react/simple-table';
import { statuses, type Order } from './orders';
import type { Words } from './words';

const PAGE = 8;

/** The orders behind the figures, a page at a time. */
export function OrderList({ t, found, page, onPage, onClear }: { t: Words; found: readonly Order[]; page: number; onPage: (page: number) => void; onClear: () => void }) {
  const reader = useReader();
  if (!found.length) return <EmptyState kind="noResults" action={<Button onClick={onClear}>{t('مسح البحث والمرشحات', 'Clear search and filters')}</Button>} />;
  return (
    <>
      <SimpleTable<Order> label={t('الطلبات', 'Orders')} rows={found.slice((page - 1) * PAGE, page * PAGE)} rowId={row => row.id} rowName={row => `${t('طلب', 'Order')} ${row.id}`} columns={[
        { id: 'id', title: t('الطلب', 'Order'), cell: row => <a className="lz-num" href={`#order-${row.id}`}>{row.id}</a> },
        { id: 'customer', title: t('العميل', 'Customer'), cell: row => <bdi>{t(...row.customer)}</bdi> },
        { id: 'date', title: t('التاريخ', 'Date'), cell: row => <DateText value={row.date} /> },
        { id: 'status', title: t('الحالة', 'Status'), cell: row => <Badge tone={statuses[row.status].tone}>{t(...statuses[row.status].name)}</Badge> },
        { id: 'total', title: t('الإجمالي', 'Total'), number: true, cell: row => <bdi className="lz-num">{formatMoney(row.total, 'SAR', reader)}</bdi> },
      ]} />
      <Pager page={page} pageSize={PAGE} total={found.length} onChange={next => onPage(next.page)} />
    </>
  );
}
