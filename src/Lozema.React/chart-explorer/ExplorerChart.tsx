/** @jsxImportSource react */
import { DonutChart } from '../advanced-data/advanced-charts';
import { BarChart, ColumnChart, LineChart } from '../charts/charts';
import { Heatmap } from '../heatmap/heatmap';
import type { ExploreKind } from './exploration';
import type { ExploreValues } from './kinds';

export interface ExplorerChartProps {
  kind: ExploreKind;
  values: ExploreValues;
  title: string;
  summary: string;
  /** What the categories are. */
  axis: string;
  isTime: boolean;
  /** The name of the value, for a chart without a second dimension. */
  measure: string;
  nameOf: (id: string) => string;
  splitName: (id: string) => string;
  format: (value: number) => string;
  height: number | undefined;
}

/** The values as one kind of chart. */
export function ExplorerChart({ kind, values: { categories, series }, title, summary, axis, isTime, measure, nameOf, splitName, format, height }: ExplorerChartProps) {
  if (kind === 'donut') return <DonutChart label={title} parts={categories.map((id, at) => ({ id, name: nameOf(id), value: series[0]?.values[at] ?? 0 }))} format={format} />;
  /* The frame around it is a landmark with the title, so the table inside needs another name. */
  if (kind === 'heatmap') return <Heatmap title={summary} rows={categories.map(id => ({ id, text: nameOf(id) }))} columns={series.map(({ id }) => ({ id, text: splitName(id) }))} values={categories.map((_, at) => series.map(one => one.values[at] ?? null))} format={format} />;
  const isOne = series.length === 1 && series[0]!.id === '';
  const given = { title, summary, axis, format, categories: categories.map(nameOf), series: series.map(({ id, values }) => ({ id: id || 'value', name: isOne ? measure : splitName(id), values })) };
  if (kind === 'bar') return <BarChart {...given} />;
  if (kind === 'line') return <LineChart {...given} time={isTime} height={height} />;
  return <ColumnChart {...given} time={isTime} stacked={kind === 'stacked'} height={height} />;
}
