/** @jsxImportSource react */
import { ColumnChart, LineChart } from '@lozema/react/charts';
import { reader } from '../../Shared/page.tsx';
import { figure, type Found } from './reports.ts';

/** A file of its own, loaded when a report has something to draw. */
export default function ReportPicture({ title, axis, found: { Columns: columns, Rows: rows, Total: total }, at, isTime, text }: { title: string; axis: string; found: Found; at: readonly number[]; isTime: boolean; text: (key: string, ...values: string[]) => string }) {
  const Chart = isTime ? LineChart : ColumnChart;
  const { Unit: unit } = columns[at[0]!]!;
  const format = (value: number) => figure(value, unit, reader, text);
  const series = at.map(i => ({ id: columns[i]!.Key, name: columns[i]!.Name, values: rows.map(row => row.Values[i] ?? null) }));
  return <Chart title={title} axis={axis} time={isTime} categories={rows.map(row => row.From ?? row.Name)} series={series} format={format} summary={at.filter(i => total[i] !== null && total[i] !== undefined).map(i => `${columns[i]!.Name}: ${format(total[i]!)}`).join(' · ')} />;
}
