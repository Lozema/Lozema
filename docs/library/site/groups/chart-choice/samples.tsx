/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import * as L from '@lozema/react';
import * as Figures from '@lozema/react/advanced-charts';
import * as Choice from '@lozema/react/chart-choice';
import * as Charts from '@lozema/react/charts';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/chart-choice/chart-choice.css';

export const ChartChoice: Sample = ({ t }) => {
  const reader = L.useReader();
  const [months, setMonths] = useState<readonly string[]>([]);
  const [states, setStates] = useState<readonly string[]>([]);
  const names = [t('سبتمبر', 'September'), t('أكتوبر', 'October'), t('نوفمبر', 'November'), t('ديسمبر', 'December')];
  /* The orders of each month by state: new, sent, delivered. */
  const orders: Record<string, readonly number[]> = { new: [4, 6, 9, 21], sent: [12, 15, 20, 34], done: [98, 120, 131, 87] };
  const stateNames: Record<string, string> = { new: t('جديد', 'New'), sent: t('مُرسل', 'Sent'), done: t('تم التسليم', 'Delivered') };
  const sum = (state: string, inMonths: readonly string[]) => orders[state]!.reduce((all, value, at) => all + (!inMonths.length || inMonths.includes(names[at]!) ? value : 0), 0);
  const shown = Object.keys(orders).filter(state => !states.length || states.includes(state));
  /* Each chart follows the choice of the other one, and keeps all its own values. */
  return (
    <>
      <Choice.ChartChoice label={t('الأشهر', 'Months')} chosen={months} onChosen={setMonths}>
        <Charts.ColumnChart
          title={t('الطلبات في كل شهر', 'Orders by month')} summary={t('ديسمبر لم ينته بعد.', 'December is not over yet.')} axis={t('الشهر', 'Month')} categories={names} height={200}
          series={[{ id: 'orders', name: t('الطلبات', 'Orders'), values: names.map((_, at) => shown.reduce((all, state) => all + orders[state]![at]!, 0)) }]}
        />
      </Choice.ChartChoice>
      <Choice.ChartChoice label={t('الحالات', 'States')} chosen={states} onChosen={setStates} nameOf={id => stateNames[id]!}>
        <Figures.DonutChart label={t('الطلبات حسب الحالة', 'Orders by state')} parts={Object.keys(orders).map(id => ({ id, name: stateNames[id]!, value: sum(id, months) }))} />
      </Choice.ChartChoice>
      <p>{t('الطلبات في القائمة', 'Orders in the list')}: <strong><bdi className="lz-num">{formatNumber(shown.reduce((all, state) => all + sum(state, months), 0), reader)}</bdi></strong></p>
    </>
  );
};
