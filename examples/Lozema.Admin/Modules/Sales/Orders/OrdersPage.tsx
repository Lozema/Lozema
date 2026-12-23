/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { DatePicker, Field, FilterBar, SegmentedControl, Toasts } from '@lozema/react';
import { gridPageInit, serviceCall, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { inPage, pageData, reader, say } from '../../Shared/page.tsx';
import { NO_FILTERS, readFilters, writeFilters, type Filters, type PageData } from './orders.ts';
import { OrdersGrid } from './OrdersGrid.tsx';

interface Counts extends ServiceResponse { Counts: { Status: string; Orders: number }[]; All: number }
const { Statuses: statuses } = pageData<PageData>();
const initial = readFilters(location.search, Object.keys(statuses));
const grid = new OrdersGrid({ element: '#orders', statuses, filters: initial });
gridPageInit(grid);

function OrderFilters() {
  const [filters, setFilters] = useState(initial);
  const [counts, setCounts] = useState<Counts | null>(null);
  useEffect(() => {
    let isHere = true;
    /* Without the counts the tabs still work. */
    serviceCall<Counts>({ service: 'Sales/Order/CountByStatus', request: {} }).then(found => { if (isHere) setCounts(found); }, () => {});
    return () => { isHere = false; };
  }, []);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    history.replaceState(null, '', location.pathname + writeFilters(next));
    grid.filterBy(next);
  };
  const count = (number: number | undefined) => (number === undefined ? undefined : formatNumber(number, reader));
  return (
    <>
      <div className="host-tabs">
        <SegmentedControl label={say('Db.Sales.Order.Status')} value={filters.status ?? 'all'} onChange={status => change({ status: status === 'all' ? null : status })}
          items={[{ value: 'all', text: say('Site.Orders.All'), count: count(counts?.All) },
            ...Object.entries(statuses).map(([value, text]) => ({ value, text, count: count(counts?.Counts.find(c => c.Status === value)?.Orders) }))]} />
      </div>
      <FilterBar search={filters.q} onSearch={q => change({ q })} placeholder={say('Site.Orders.SearchHint')} count={[filters.from, filters.to].filter(Boolean).length}
        onClear={() => change({ ...NO_FILTERS, status: filters.status })} tools={<ExportMenu service="Sales/Order/Export" request={() => grid.exportRequest()} />}>
        <Field label={say('Site.Orders.From')}><DatePicker value={filters.from} max={filters.to ?? undefined} onChange={(from, problem) => { if (!problem) change({ from }); }} /></Field>
        <Field label={say('Site.Orders.To')}><DatePicker value={filters.to} min={filters.from ?? undefined} onChange={(to, problem) => { if (!problem) change({ to }); }} /></Field>
      </FilterBar>
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<OrderFilters />));
