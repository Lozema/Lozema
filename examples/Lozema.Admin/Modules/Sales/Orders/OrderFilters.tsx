/** @jsxImportSource react */
import { Button, Select } from '@lozema/react';
import { describeRule } from '@lozema/react/dynamic-dates';
import { useConditionFilters } from '@lozema/react/filter-set';
import { conditionChart, VisualFilterBar, type VisualFilter } from '@lozema/react/visual-filters';
import { lazy, Suspense } from 'react';
import { ask, reader, say, zone } from '../../Shared/page.tsx';
import { QueryBar } from '../../Shared/ListTools.tsx';
import { conditions, fields, page, text, title } from './analysisParts.tsx';
import { USUAL, without, type Look, type PartsResponse } from './orderAnalysis.ts';
import { withMeaning } from './orderConditions.ts';
import { NO_FILTERS, type Filters } from './orderList.ts';

const OrderPeriod = lazy(() => import('./OrderPeriod.tsx'));
const payment = conditions.find(field => field.name === 'Payment')!;

/** The parts of a chart that is a filter. What it asks holds every filter but its own. */
const partsOf = (field: string, names: Readonly<Record<string, string>>): VisualFilter['load'] => async question => {
  const { Parts } = await ask<PartsResponse>('Sales/OrderAnalysis/Parts', { ...(JSON.parse(question) as object), Field: field }, false);
  return Parts.map(part => ({ id: part.Id, name: names[part.Id], value: part.Orders }));
};
const loadStatuses = partsOf('Status', page.Statuses);
const loadPayments = partsOf('Payment', page.Payments);

/** The filters of the page that analyses orders, as fields or as charts. */
export default function OrderFilters({ filters, look, onFilters, onLook }: { filters: Filters; look: Look; onFilters: (part: Partial<Filters>) => void; onLook: (look: Look) => void }) {
  const { period, where, status } = filters;
  const changeWhere = (next: Filters['where']) => onFilters(withMeaning(period, next, conditions, zone));
  const changePeriod = (next: Filters['period']) => onFilters(withMeaning(next, where, conditions, zone));
  const said = period && describeRule(period, reader);
  const more = useConditionFilters(conditions, where, changeWhere);
  return (
    <VisualFilterBar look={look.look} onLook={next => onLook({ ...look, look: next })} shown={look.shown} onShown={shown => onLook({ ...look, shown })} usual={USUAL}
      onClear={() => onFilters(NO_FILTERS)} search={filters.q} query={<QueryBar fields={fields} value={filters.q} placeholder={say('Site.Orders.SearchHint')} onChange={(q, { text: asked, filters: found }) => onFilters({ q, asked: { text: asked, filters: found } })} />}
      filters={[
        {
          id: 'period', label: title('OrderDate'), group: true, active: said, onRemove: () => changePeriod(null),
          control: <Suspense fallback={<Button className="lz-filter-button" disabled>{said}</Button>}><OrderPeriod value={period} onChange={(next, isComplete) => { if (isComplete) changePeriod(next); }} /></Suspense>,
        },
        {
          id: 'status', label: title('Status'), active: status && page.Statuses[status]!, onRemove: () => onFilters({ status: null }),
          control: <Select value={status} placeholder={say('Site.Orders.All')} onChange={next => onFilters({ status: next })} items={Object.entries(page.Statuses).map(([value, name]) => ({ value, text: name }))} />,
        },
        ...more,
      ]}
      charts={[
        { id: 'status', measure: text('Orders'), single: true, chosen: status ? [status] : [], onChosen: ([next]) => onFilters({ status: next ?? null }), ask: without(filters, 'status', conditions, zone), load: loadStatuses },
        { ...conditionChart(payment, conditions, where, changeWhere, { measure: text('Orders'), load: loadPayments }), ask: without(filters, 'Payment', conditions, zone) },
      ]} />
  );
}
