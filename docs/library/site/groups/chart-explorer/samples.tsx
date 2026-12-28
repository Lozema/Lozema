/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import * as L from '@lozema/react';
import * as Explorer from '@lozema/react/chart-explorer';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/chart-explorer/chart-explorer.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-frame/chart-frame.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/heatmap/heatmap.css';

export const ChartExplorer: Sample = ({ t }) => {
  const reader = L.useReader();
  /* What the server would add up. Each row: month, city, way of paying, orders, amount. */
  const sales = ['2026-09', '2026-10', '2026-11', '2026-12'].flatMap((month, m) => ['riyadh', 'jeddah', 'dammam'].flatMap((city, c) => ['card', 'cash'].map((payment, p) => ({ month, city, payment, orders: 40 + m * 9 - c * 11 - p * 14, amount: (40 + m * 9 - c * 11 - p * 14) * (310 - c * 35 + p * 20) }))));
  const names: Record<string, string> = { '2026-09': t('سبتمبر', 'September'), '2026-10': t('أكتوبر', 'October'), '2026-11': t('نوفمبر', 'November'), '2026-12': t('ديسمبر', 'December'), riyadh: t('الرياض', 'Riyadh'), jeddah: t('جدة', 'Jeddah'), dammam: t('الدمام', 'Dammam'), card: t('بطاقة', 'Card'), cash: t('نقدًا', 'Cash') };
  const measures: Explorer.ExploreMeasure[] = [{ id: 'orders', title: t('عدد الطلبات', 'Number of orders'), adds: true }, { id: 'amount', title: t('المبيعات', 'Sales'), adds: true }, { id: 'average', title: t('متوسط الطلب', 'Average order'), adds: false }];
  const dimensions: Explorer.ExploreDimension[] = [{ id: 'month', title: t('الشهر', 'Month'), type: 'time' }, { id: 'city', title: t('المدينة', 'City'), type: 'names' }, { id: 'payment', title: t('طريقة الدفع', 'Way of paying'), type: 'names' }];
  const [value, setValue] = useState<Explorer.Exploration>({ measure: 'orders', by: 'city', split: null, kind: null });
  /* In an application: fetch('/orders/explore', { method: 'POST', body: JSON.stringify(question), signal }). */
  const load = ({ measure, by, split }: Explorer.ExploreQuestion): Promise<Explorer.ExploreRow[]> => {
    const keyOf = (row: (typeof sales)[number]) => `${row[by as 'city']} ${split ? row[split as 'city'] : ''}`;
    return Promise.resolve([...new Set(sales.map(keyOf))].map(key => {
      const rows = sales.filter(row => keyOf(row) === key);
      const [orders, amount] = [rows.reduce((sum, row) => sum + row.orders, 0), rows.reduce((sum, row) => sum + row.amount, 0)];
      return { by: rows[0]![by as 'city'], split: split && rows[0]![split as 'city'], value: measure === 'orders' ? orders : measure === 'amount' ? amount : amount / orders };
    }));
  };
  return (
    <Explorer.ChartExplorer
      label={t('الطلبات', 'Orders')} measures={measures} dimensions={dimensions} value={value} onChange={setValue} load={load}
      nameOf={(_, id) => names[id]} format={(number, measure) => (measure === 'orders' ? formatNumber(number, reader) : formatMoney(number, 'SAR', reader))}
    />
  );
};
