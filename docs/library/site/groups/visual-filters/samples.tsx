/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import * as L from '@lozema/react';
import * as Filters from '@lozema/react/filter-set';
import * as Visual from '@lozema/react/visual-filters';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/filter-set/filter-set.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-choice/chart-choice.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/visual-filters/visual-filters.css';

export const VisualFilterBar: Sample = ({ t }) => {
  const reader = L.useReader();
  /* What the server would count. Each row: status, city, day, how many orders. */
  const orders = [['new', 'riyadh', '2026-12-22', 9], ['new', 'jeddah', '2026-12-24', 14], ['sent', 'riyadh', '2026-12-23', 31], ['sent', 'jeddah', '2026-12-22', 18], ['sent', 'dammam', '2026-12-24', 12], ['done', 'riyadh', '2026-12-21', 64], ['done', 'jeddah', '2026-12-23', 27], ['done', 'dammam', '2026-12-21', 22]] as const;
  const fields: Filters.FilterField[] = [
    { name: 'Status', text: t('الحالة', 'Status'), type: 'choice', items: [{ value: 'new', text: t('جديد', 'New') }, { value: 'sent', text: t('مُرسل', 'Sent') }, { value: 'done', text: t('تم التسليم', 'Delivered') }] },
    { name: 'City', text: t('المدينة', 'City'), type: 'choice', items: [{ value: 'riyadh', text: t('الرياض', 'Riyadh') }, { value: 'jeddah', text: t('جدة', 'Jeddah') }, { value: 'dammam', text: t('الدمام', 'Dammam') }] },
    { name: 'Day', text: t('يوم الطلب', 'Day of the order'), type: 'date' },
  ];
  const [conditions, setConditions] = useState<readonly Filters.FilterCondition[]>([]);
  const [shown, setShown] = useState<readonly string[]>(['Status', 'City', 'Day']);
  const [look, setLook] = useState<'charts' | 'fields'>('charts');
  const [search, setSearch] = useState('');
  const cityOf = (id: string) => fields[1]!.items!.find(one => one.value === id)!.text;
  const holds = (row: (typeof orders)[number], left: readonly Filters.FilterCondition[]) => cityOf(row[1]).toLowerCase().includes(search.toLowerCase()) && left.every(({ field, value }) => [value].flat().includes(row[fields.findIndex(one => one.name === field)] as string));
  /* In an application: fetch('/orders/count-by?field=City', { method: 'POST', body: ask, signal }). */
  const countBy = (at: number) => () => {
    const rows = orders.filter(row => holds(row, conditions.filter(one => one.field !== fields[at]!.name)));
    /* Names with the largest first, days in their order. */
    const whole = (id: string) => orders.reduce((sum, row) => sum + (row[at] === id ? row[3] : 0), 0);
    const ids = [...new Set(orders.map(row => String(row[at])))].toSorted((a, b) => (at < 2 ? whole(b) - whole(a) : a.localeCompare(b)));
    return Promise.resolve(ids.map(id => ({ id, name: fields[at]!.items?.find(one => one.value === id)?.text, value: rows.reduce((sum, row) => sum + (row[at] === id ? row[3] : 0), 0) })));
  };
  const chart = (at: number, kind: 'bar' | 'line' | 'donut') => Visual.conditionChart(fields[at]!, fields, conditions, setConditions, { kind, measure: t('عدد الطلبات', 'Number of orders'), search, load: countBy(at) });
  return (
    <Visual.VisualFilterBar
      filters={Filters.useConditionFilters(fields, conditions, setConditions)} charts={[chart(0, 'donut'), chart(1, 'bar'), chart(2, 'line')]}
      look={look} onLook={setLook} shown={shown} usual={['Status', 'City', 'Day']} onShown={setShown}
      search={search} onSearch={setSearch} placeholder={t('المدينة', 'City')} onClear={() => { setConditions([]); setSearch(''); }}
      tools={<L.Badge tone="info"><bdi>{t('الطلبات', 'Orders')}</bdi> <bdi className="lz-num">{formatNumber(orders.filter(row => holds(row, conditions)).reduce((sum, row) => sum + row[3], 0), reader)}</bdi></L.Badge>}
    />
  );
};
