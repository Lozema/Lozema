/** @jsxImportSource react */
import { useState } from 'react';
import type { ChartSeries } from './Chart';
import { ChartLegend } from './ChartLegend';
import { MOST_SERIES } from './marks';
import { useWords } from './words';

/** The series with their places, without those that a person has hidden, and the names above the chart that hide them. */
export const useSeries = (series: readonly ChartSeries[], kind: 'line' | 'column') => {
  if (series.length > MOST_SERIES) throw new RangeError(`A chart shows at most ${MOST_SERIES} series, not ${series.length}`);
  const words = useWords();
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const has = (id: string) => hidden.includes(id);
  return {
    shown: series.map((one, place) => ({ ...one, place })).filter(one => !has(one.id)),
    /** What stands in place of a chart without a single value. */
    none: series.some(one => one.values.some(value => value !== null)) ? null : <p className="lz-chart-none lz-muted">{words.none}</p>,
    legend: series.length > 1 ? <ChartLegend kind={kind} items={series.map(({ id, name }) => ({ id, name, hidden: has(id) }))} onToggle={id => setHidden(has(id) ? hidden.filter(one => one !== id) : [...hidden, id])} /> : null,
  };
};
