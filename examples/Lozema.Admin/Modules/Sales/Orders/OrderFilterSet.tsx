/** @jsxImportSource react */
import { Button } from '@lozema/react';
import type { FilterField } from '@lozema/react/conditions';
import { describeRule } from '@lozema/react/dynamic-dates';
import { FilterSet, useConditionFilters, type FilterSetProps } from '@lozema/react/filter-set';
import { lazy, Suspense } from 'react';
import { reader, say, zone } from '../../Shared/page.tsx';
import { withMeaning } from './orderConditions.ts';
import { NO_FILTERS, USUAL_FILTERS, type Filters } from './orderList.ts';

const OrderPeriod = lazy(() => import('./OrderPeriod.tsx'));

interface Props extends Omit<FilterSetProps, 'filters' | 'usual' | 'onClear'> {
  fields: readonly FilterField[];
  value: Filters;
  onChange: (part: Partial<Filters>) => void;
}

/** The filters above the orders, where each person chooses which ones stand there. */
export default function OrderFilterSet({ fields, value, onChange, ...bar }: Props) {
  const { period, where } = value;
  const conditions = useConditionFilters(fields, where, next => onChange(withMeaning(period, next, fields, zone)));
  const changePeriod = (next: Filters['period']) => onChange(withMeaning(next, where, fields, zone));
  const said = period && describeRule(period, reader);
  return (
    <FilterSet {...bar} usual={USUAL_FILTERS} onClear={() => onChange({ ...NO_FILTERS, status: value.status, groups: value.groups })}
      filters={[{
        id: 'period', label: say('Db.Sales.Order.OrderDate'), group: true, active: said, onRemove: () => changePeriod(null),
        /* As high as the field that takes its place. */
        control: <Suspense fallback={<Button className="lz-filter-button" disabled>{said}</Button>}><OrderPeriod value={period} onChange={(next, isComplete) => { if (isComplete) changePeriod(next); }} /></Suspense>,
      }, ...conditions]} />
  );
}
