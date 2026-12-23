/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { DatePicker, Field, FilterBar, SegmentedControl, Toasts } from '@lozema/react';
import { gridPageInit, serviceCall, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { inPage, pageData, reader, say } from '../../Shared/page.tsx';
import { ListGroups, ListQuery, ListViews, withAsked } from '../../Shared/tools.tsx';
import { useViews } from '../../Shared/useViews.ts';
import { openingOf, type Shown } from '../../Shared/views.ts';
import { GROUPS, NO_FILTERS, orderFields, readFilters, writeFilters, type Filters, type PageData } from './orders.ts';
import { OrdersGrid } from './OrdersGrid.tsx';

interface Counts extends ServiceResponse { Counts: { Status: string; Orders: number }[]; All: number }
const page = pageData<PageData>();
const { Statuses: statuses } = page;
const title = (field: string) => say(`Db.Sales.Order.${field}`);
const fields = orderFields(title, page);
const groupColumns = GROUPS.map(id => ({ id, title: title(id) }));
const filtersIn = (address: string) => withAsked(readFilters(address, Object.keys(statuses)), fields);
const opening = openingOf(location.search, page.Views!);
const initial = await filtersIn(opening.address);
const grid = new OrdersGrid({ element: '#orders', page, filters: initial });
/* On a phone each order is a card, and the line of a group would be as high as one. */
const isWide = !grid.isPhone;
grid.prepare(initial, opening.sort);
if (isWide && initial.groups.length) grid.showGroups(initial.groups);
gridPageInit(grid);

function OrderFilters() {
  const [filters, setFilters] = useState(initial);
  const [counts, setCounts] = useState<Counts | null>(null);
  const { view, sort, setSort, keep } = useViews(grid, opening);
  useEffect(() => {
    let isHere = true;
    /* Without the counts the tabs still work. */
    serviceCall<Counts>({ service: 'Sales/Order/CountByStatus', request: {} }).then(found => { if (isHere) setCounts(found); }, () => {});
    return () => { isHere = false; };
  }, []);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    keep(writeFilters(next));
    if (part.groups) grid.showGroups(part.groups);
    else grid.filterBy(next);
  };
  const openView = async (id: number | null, shown?: Shown) => {
    const next = shown ? await filtersIn(shown.address) : filters;
    keep(writeFilters(next), id);
    if (!shown) return;
    setFilters(next);
    setSort(shown.sort);
    grid.prepare(next, shown.sort);
    if (isWide && next.groups.join() !== filters.groups.join()) grid.showGroups(next.groups);
    else grid.filterBy(next);
  };
  const views = <ListViews list="orders" data={page.Views!} fields={fields} view={view} shown={{ address: writeFilters(filters), sort }} tidy={address => writeFilters(readFilters(address, Object.keys(statuses)))} onView={(id, shown) => void openView(id, shown)} />;
  const count = (number: number | undefined) => (number === undefined ? undefined : formatNumber(number, reader));
  return (
    <>
      <div className="host-tabs-and-tools">
        <div className="host-tabs">
          <SegmentedControl label={say('Db.Sales.Order.Status')} value={filters.status ?? 'all'} onChange={status => change({ status: status === 'all' ? null : status })}
            items={[{ value: 'all', text: say('Site.Orders.All'), count: count(counts?.All) },
              ...Object.entries(statuses).map(([value, text]) => ({ value, text, count: count(counts?.Counts.find(c => c.Status === value)?.Orders) }))]} />
        </div>
        {isWide ? views : null}
        {isWide ? <ListGroups columns={groupColumns} value={filters.groups} onChange={groups => change({ groups })} /> : null}
      </div>
      <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={say('Site.Orders.SearchHint')} onChange={change} />} count={[filters.from, filters.to].filter(Boolean).length}
        onClear={() => change({ q: '', asked: NO_FILTERS.asked, from: null, to: null })} tools={<>{isWide ? null : views}<ExportMenu service="Sales/Order/Export" request={() => grid.exportRequest()} /></>}>
        <Field label={say('Site.Orders.From')}><DatePicker value={filters.from} max={filters.to ?? undefined} onChange={(from, problem) => { if (!problem) change({ from }); }} /></Field>
        <Field label={say('Site.Orders.To')}><DatePicker value={filters.to} min={filters.from ?? undefined} onChange={(to, problem) => { if (!problem) change({ to }); }} /></Field>
      </FilterBar>
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<OrderFilters />));
