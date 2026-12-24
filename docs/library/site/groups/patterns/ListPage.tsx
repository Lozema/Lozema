/** @jsxImportSource react */
import { formatMoney, matches } from '@lozema/core';
import { Badge, Button, ConfirmDialog, DateText, Dialog, EmptyState, Field, FilterBar, PageHeader, Select, showToast, useFilters, useReader } from '@lozema/react';
import { Card, KeyValueList } from '@lozema/react/content';
import { useState } from 'react';
import { allOrders, statuses, type Order } from './orders';
import { PageState, type PatternProps } from './PageState';
import { Table } from './Table';
import { useNumber } from './words';

const PAGE = 8;
const statusKeys = Object.keys(statuses) as Order['status'][];

export function ListPage({ t, state = 'ready' }: PatternProps) {
  const number = useNumber();
  const reader = useReader();
  const [orders, setOrders] = useState(allOrders);
  /* Search, filter, order and page stand in the address. They are still there after a reload and after Back from a record. */
  const { values, count, set, clear } = useFilters({ q: '', status: '', sort: 'id', down: 'yes', page: '1' }, { resets: [], uncounted: ['q', 'sort', 'down', 'page'] });
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [edited, setEdited] = useState<Order | null>(null);
  const [isAsking, setAsking] = useState(false);
  const money = (value: number) => formatMoney(value, 'SAR', reader);
  const statusItems = statusKeys.map(value => ({ value, text: t(...statuses[value].name) }));

  const isDown = values.down === 'yes';
  const found = orders
    .filter(({ id, customer, status }) => (!values.status || status === values.status) && (matches(values.q, id, t(...customer))))
    .toSorted((a, b) => (values.sort === 'total' ? a.total - b.total : values.sort === 'date' ? a.date.localeCompare(b.date) : Number(a.id) - Number(b.id)) * (isDown ? -1 : 1));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  const page = Math.min(pages, Number(values.page) || 1);
  const shown = found.slice((page - 1) * PAGE, page * PAGE);
  const goTo = (next: number) => set({ page: String(next) });

  const record = orders.find(({ id }) => id === open);
  if (record) {
    return (
      <>
        <PageHeader title={`${t('طلب', 'Order')} ${record.id}`} crumbs={[{ text: t('الطلبات', 'Orders'), href: '#orders' }]} status={<Badge tone={statuses[record.status].tone}>{t(...statuses[record.status].name)}</Badge>}
          actions={<Button icon="arrow" onClick={() => setOpen(null)}>{t('الرجوع إلى القائمة', 'Back to the list')}</Button>} />
        <Card title={t('بيانات الطلب', 'Order details')}>
          <KeyValueList items={[{ label: t('العميل', 'Customer'), value: t(...record.customer) }, { label: t('التاريخ', 'Date'), value: <DateText value={record.date} /> }, { label: t('الإجمالي', 'Total'), value: <bdi className="lz-num">{money(record.total)}</bdi> }]} />
        </Card>
      </>
    );
  }
  const add = <Button variant="main" icon="plus" onClick={() => showToast(t('هنا تُفتح صفحة طلب جديد', 'A page for a new order opens here'))}>{t('طلب جديد', 'New order')}</Button>;
  return (
    <>
      <PageHeader title={t('الطلبات', 'Orders')} actions={state === 'denied' ? undefined : add} />
      <PageState t={t} state={state} empty={<EmptyState kind="noData" title={t('لا طلبات بعد', 'No orders yet')} text={t('يظهر هنا كل طلب يصل من المتجر.', 'Every order from the store appears here.')} action={add} />}>
        <div className="pattern">
          <FilterBar search={values.q} onSearch={q => set({ q, page: '1' })} placeholder={t('الرقم أو العميل', 'Number or customer')} count={count} onClear={clear} result={`${t('عدد الطلبات:', 'Orders:')} ${number(found.length)}`}>
            <Field label={t('الحالة', 'Status')}><Select value={values.status || null} onChange={status => set({ status: status ?? '', page: '1' })} placeholder={t('كل الحالات', 'Every status')} items={statusItems} /></Field>
          </FilterBar>
          {selected.length ? (
            <output className="pattern-row">
              <span>{t('المحدد:', 'Selected:')} <bdi className="lz-num">{number(selected.length)}</bdi></span>
              <Button size="sm" icon="download" onClick={() => showToast(t('بدأ التصدير', 'The export has started'))}>{t('تصدير', 'Export')}</Button>
              <Button size="sm" variant="danger" icon="trash" onClick={() => setAsking(true)}>{t('حذف', 'Delete')}</Button>
              <Button size="sm" variant="quiet" onClick={() => setSelected([])}>{t('إلغاء التحديد', 'Clear selection')}</Button>
            </output>
          ) : null}
          {shown.length ? (
            <Table label={t('الطلبات', 'Orders')} rows={shown} rowId={row => row.id} rowName={row => `${t('تحديد الطلب', 'Select order')} ${row.id}`} selected={selected} onSelect={setSelected}
              sort={{ id: values.sort, down: isDown }} onSort={next => set({ sort: next.id, down: next.down ? 'yes' : 'no', page: '1' })} columns={[
                { id: 'id', title: t('الطلب', 'Order'), sortable: true, render: row => <button type="button" className="pattern-open lz-num" onClick={() => setOpen(row.id)}>{row.id}</button> },
                { id: 'customer', title: t('العميل', 'Customer'), render: row => <bdi>{t(...row.customer)}</bdi> },
                { id: 'date', title: t('التاريخ', 'Date'), sortable: true, render: row => <DateText value={row.date} /> },
                { id: 'status', title: t('الحالة', 'Status'), render: row => <Badge tone={statuses[row.status].tone}>{t(...statuses[row.status].name)}</Badge> },
                { id: 'total', title: t('الإجمالي', 'Total'), sortable: true, number: true, render: row => <bdi className="lz-num">{money(row.total)}</bdi> },
                { id: 'edit', title: t('إجراءات', 'Actions'), render: row => <Button size="sm" icon="edit" aria-label={`${t('تغيير حالة الطلب', 'Change the status of order')} ${row.id}`} onClick={() => setEdited(row)}>{t('الحالة', 'Status')}</Button> },
              ]} />
          ) : <EmptyState kind="noResults" action={<Button onClick={clear}>{t('مسح البحث والمرشحات', 'Clear search and filters')}</Button>} />}
          <nav className="pattern-row pattern-end" aria-label={t('صفحات القائمة', 'Pages of the list')}>
            <p>{t('صفحة', 'Page')} <bdi className="lz-num">{number(page)}</bdi> {t('من', 'of')} <bdi className="lz-num">{number(pages)}</bdi></p>
            <div className="pattern-row">
              <Button size="sm" icon="back" disabled={page === 1} onClick={() => goTo(page - 1)}>{t('السابق', 'Previous')}</Button>
              <Button size="sm" icon="next" disabled={page === pages} onClick={() => goTo(page + 1)}>{t('التالي', 'Next')}</Button>
            </div>
          </nav>
        </div>
      </PageState>
      {/* One short change needs no page of its own. */}
      <Dialog open={edited !== null} size="sm" title={`${t('حالة الطلب', 'Status of order')} ${edited?.id ?? ''}`} dirty={edited?.status !== orders.find(({ id }) => id === edited?.id)?.status} onClose={() => setEdited(null)}
        onSubmit={() => { setOrders(orders.map(one => (one.id === edited?.id ? edited : one))); setEdited(null); showToast(t('تغيرت الحالة', 'The status has changed')); }}
        footer={<Button type="submit" variant="main">{t('حفظ', 'Save')}</Button>}>
        <Field label={t('الحالة', 'Status')} required><Select required value={edited?.status ?? null} onChange={status => { if (edited && status) setEdited({ ...edited, status }); }} items={statusItems} /></Field>
      </Dialog>
      <ConfirmDialog open={isAsking} danger title={t('حذف الطلبات المحددة؟', 'Delete the selected orders?')} confirmText={t('حذف', 'Delete')} onCancel={() => setAsking(false)}
        onConfirm={() => { setOrders(orders.filter(({ id }) => !selected.includes(id))); setSelected([]); setAsking(false); showToast(t('حُذفت الطلبات', 'The orders are deleted')); }}>
        {t('عدد الطلبات:', 'Orders:')} <bdi className="lz-num">{number(selected.length)}</bdi>. {t('لا يمكن التراجع عن الحذف.', 'This cannot be undone.')}
      </ConfirmDialog>
    </>
  );
}
