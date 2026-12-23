/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { Button, DatePicker, Field, Icon, SegmentedControl, TextInput, Toasts } from '@lozema/react';
import { gridPageInit, serviceCall, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { inPage, pageData, reader, say } from '../../Shared/page.tsx';
import { NO_FILTERS, readFilters, writeFilters, type Filters, type PageData } from './orders.ts';
import { OrdersGrid } from './OrdersGrid.tsx';

interface Counts extends ServiceResponse { Counts: { Status: string; Orders: number }[]; All: number }
const TYPING_MS = 300;
const { Statuses: statuses } = pageData<PageData>();
const initial = readFilters(location.search, Object.keys(statuses));
const grid = new OrdersGrid({ element: '#orders', statuses, filters: initial });
gridPageInit(grid);

function OrderFilters() {
  const [filters, setFilters] = useState(initial);
  const [counts, setCounts] = useState<Counts | null>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let isHere = true;
    /* Without the counts the tabs still work. */
    serviceCall<Counts>({ service: 'Sales/Order/CountByStatus', request: {} }).then(found => { if (isHere) setCounts(found); }, () => {});
    return () => { isHere = false; clearTimeout(typing.current); };
  }, []);
  const change = (part: Partial<Filters>, wait = 0) => {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => { history.replaceState(null, '', location.pathname + writeFilters(next)); grid.filterBy(next); }, wait);
  };
  const count = (number: number | undefined) => (number === undefined ? undefined : formatNumber(number, reader));
  return (
    <>
      <div className="host-tabs">
        <SegmentedControl label={say('Db.Sales.Order.Status')} value={filters.status ?? 'all'} onChange={status => change({ status: status === 'all' ? null : status })}
          items={[{ value: 'all', text: say('Site.Orders.All'), count: count(counts?.All) },
            ...Object.entries(statuses).map(([value, text]) => ({ value, text, count: count(counts?.Counts.find(c => c.Status === value)?.Orders) }))]} />
      </div>
      <search className="host-filters">
        <Field label={say('Site.Orders.Search')}><TextInput type="search" start={<Icon name="search" />} placeholder={say('Site.Orders.SearchHint')} value={filters.q} onChange={q => change({ q }, TYPING_MS)} /></Field>
        <Field label={say('Site.Orders.From')}><DatePicker value={filters.from} max={filters.to ?? undefined} onChange={(from, problem) => { if (!problem) change({ from }); }} /></Field>
        <Field label={say('Site.Orders.To')}><DatePicker value={filters.to} min={filters.from ?? undefined} onChange={(to, problem) => { if (!problem) change({ to }); }} /></Field>
        <div className="host-filter-ends">
          {writeFilters(filters) ? <Button variant="quiet" onClick={() => change(NO_FILTERS)}>{say('Site.Orders.Clear')}</Button> : null}
          <ExportMenu service="Sales/Order/Export" request={() => grid.exportRequest()} />
        </div>
      </search>
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<OrderFilters />));
