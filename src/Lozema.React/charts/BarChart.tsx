/** @jsxImportSource react */
import { use, type ReactNode } from 'react';
import { chartChoosing, useReader } from '../index';
import type { ChartProps } from './Chart';
import { ChartTable } from './ChartTable';
import { useSaid } from './said';
import { useFills } from './marks';
import { useSeries } from './useSeries';

export interface BarChartProps extends Omit<ChartProps, 'time' | 'height' | 'target'> {
  /** The series of one category in one bar, with their sum at its end. Only for amounts that are not below zero. */
  stacked?: boolean | undefined;
}

/** Compares values under each other. For long names, or for more categories than columns have room for. */
export function BarChart({ title, summary, axis, categories, series, format, stacked = false, onSelect }: BarChartProps) {
  const isRtl = useReader().language === 'ar';
  const { said, nameOf } = useSaid(format);
  const { patterns, fillOf } = useFills();
  const choosing = use(chartChoosing);
  const { shown, none, legend } = useSeries(series, 'column');
  if (none) return none;

  /* Nothing known is not zero. */
  const sumOf = (at: number) => (shown.some(({ values }) => typeof values[at] === 'number') ? shown.reduce((sum, { values }) => sum + Math.max(0, values[at] ?? 0), 0) : null);
  const all = stacked ? categories.map((_, at) => sumOf(at) ?? 0) : shown.flatMap(({ values }) => values.map(value => value ?? 0));
  const [low, high] = [Math.min(0, ...all), Math.max(0, ...all)];
  const share = (value: number) => ((value - low) / (high - low || 1)) * 100;
  /** A piece of a bar between two values. It starts at the side where reading starts. */
  const piece = (key: string, place: number, from: number, to: number) => {
    const [start, end] = [share(Math.min(from, to)), share(Math.max(from, to))];
    return <rect key={key} x={`${isRtl ? 100 - end : start}%`} width={`${end - start}%`} height="100%" rx="2" fill={fillOf(place)} />;
  };
  const zero = `${isRtl ? 100 - share(0) : share(0)}%`;
  const line = (key: string, pieces: ReactNode, value: string, name?: string) => (
    <div key={key} className="lz-bars-line">
      <svg aria-hidden="true">
        {low < 0 ? <line x1={zero} x2={zero} y2="100%" className="lz-chart-zero" /> : null}
        {pieces}
      </svg>
      <span>{name ? <span className="lz-sr">{name}: </span> : null}<bdi className="lz-num">{value}</bdi></span>
    </div>
  );

  return (
    <figure className="lz-chart">
      <figcaption className="lz-sr">{title}. {summary}</figcaption>
      {legend}
      {/* The fills are named from the bars, so their picture must be there but takes no room. */}
      <svg width="0" height="0" className="lz-bars-fills" aria-hidden="true">{patterns}</svg>
      <ul className="lz-bars">
        {categories.map((category, at) => {
          let from = 0;
          return (
            <li key={category} className={choosing?.look(category)}>
              {choosing ? choosing.name(category, nameOf(category)) : onSelect ? <button type="button" onClick={() => onSelect(at)}><bdi>{nameOf(category)}</bdi></button> : <bdi>{nameOf(category)}</bdi>}
              <div>
                {stacked
                  ? line('all', shown.map(({ id, place, values }) => {
                    const start = from;
                    from += Math.max(0, values[at] ?? 0);
                    return piece(id, place, start, from);
                  }), said(sumOf(at)))
                  : shown.map(({ id, place, name, values }) => line(id, typeof values[at] === 'number' ? piece(id, place, 0, values[at]) : null, said(values[at]), series.length > 1 ? name : undefined))}
              </div>
            </li>
          );
        })}
      </ul>
      <ChartTable title={title} axis={axis} categories={categories} series={series} format={format} />
    </figure>
  );
}
