/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import * as L from '@lozema/react';
import * as Frames from '@lozema/react/chart-frame';
import * as Charts from '@lozema/react/charts';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/chart-frame/chart-frame.css';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/special-charts/special-charts.css';

export const ChartFrame: Sample = ({ t }) => {
  const reader = L.useReader();
  const [path, setPath] = useState<readonly Frames.ChartLevel[]>([]);
  const regions = [
    { id: 'middle', name: t('الوسطى', 'Central'), cities: [t('الرياض', 'Riyadh'), t('بريدة', 'Buraydah')], values: [312, 74] },
    { id: 'west', name: t('الغربية', 'Western'), cities: [t('جدة', 'Jeddah'), t('مكة', 'Makkah'), t('المدينة', 'Madinah')], values: [158, 96, 61] },
    { id: 'east', name: t('الشرقية', 'Eastern'), cities: [t('الدمام', 'Dammam'), t('الأحساء', 'Al Ahsa')], values: [171, 43] },
  ];
  const region = regions.find(one => one.id === path[0]?.id);
  return (
    <Frames.ChartFrame title={t('المبيعات هذا الشهر', 'Sales this month')} start={t('كل المناطق', 'All regions')} path={path} onPath={setPath}>
      <Charts.BarChart
        title={t('المبيعات', 'Sales')}
        summary={region ? t(`${region.cities[0]} أعلى مدن المنطقة.`, `${region.cities[0]} is the first city of the region.`) : t('الوسطى أعلى المناطق.', 'The central region is first.')}
        axis={region ? t('المدينة', 'City') : t('المنطقة', 'Region')}
        categories={region ? region.cities : regions.map(one => one.name)}
        series={[{ id: 'sales', name: t('المبيعات', 'Sales'), values: region ? region.values : regions.map(one => one.values.reduce((sum, value) => sum + value, 0)) }]}
        format={value => t(`${formatNumber(value, reader)} ألف ر.س`, `SAR ${formatNumber(value, reader)}K`)}
        onSelect={region ? undefined : at => setPath([{ id: regions[at]!.id, name: regions[at]!.name }])}
      />
    </Frames.ChartFrame>
  );
};
