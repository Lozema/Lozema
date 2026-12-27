/** @jsxImportSource react */
import { formatNumber, type Language } from '@lozema/core';
import { useState } from 'react';
import { ChartExplorer, readExploration, type ChartExplorerProps, type Exploration, type ExploreRow } from '../chart-explorer/chart-explorer';
import { chartDimensions, chartMeasures, chartQuestion, type ChartWords } from '../description/chart';
import { shownAs } from '../description/shown';
import { isTooNew, TooNew } from '../description/TooNew';
import type { ChartQuestion } from '../description/types';
import { useReader } from '../index';
import type { SmartData, SmartRequest } from '../smart-data/useSmartData';

const words = {
  ar: { count: 'عدد السجلات', average: 'متوسط #', day: '#، باليوم', month: '#، بالشهر' },
  en: { count: 'Number of records', average: 'Average of #', day: '#, by day', month: '#, by month' },
} satisfies Record<Language, ChartWords>;

/** The question of the chart about the records that the table shows: the same search and conditions, on all pages. */
export type SmartQuestion = ChartQuestion & Pick<SmartRequest, 'search' | 'criteria'>;
export interface SmartChartProps<Row> extends Pick<ChartExplorerProps, 'kinds' | 'level'> {
  /** The records that the chart is about, from `useSmartData`. Give the same one to a `SmartTable`, and both follow one set of filters. */
  data: SmartData<Row>;
  /** What is counted: "Products". */
  label: string;
  /** Adds up on the server. A row has the value as it stands in a record: the number of a state, `true` or `false`, a day as `2026-12-22` and a month as `2026-12`. */
  load: (question: SmartQuestion, signal: AbortSignal) => Promise<readonly SmartChartRow[]>;
  /** What the chart shows. The page may keep it as JSON, such as in a view. What is no longer offered is replaced. Without it the chart keeps it itself. */
  value?: Exploration | null | undefined;
  onChange?: ((value: Exploration) => void) | undefined;
}
export interface SmartChartRow {
  by: string | number | boolean | null;
  split?: string | number | boolean | null | undefined;
  /** `null` where nothing was measured. */
  value: number | null;
}

/** A chart of the records in a smart table. What can be counted, by what, and how it is written comes from the server. */
export function SmartChart<Row>({ data, label, load, value, onChange, kinds, level }: SmartChartProps<Row>) {
  const reader = useReader();
  const [own, setOwn] = useState<Exploration | null>(null);
  const { description, request: { search, criteria } } = data;
  if (isTooNew(description)) return <TooNew />;
  const measures = chartMeasures(description, words[reader.language]);
  const dimensions = chartDimensions(description, words[reader.language]);
  const shown = readExploration(value === undefined ? own : value, measures, dimensions) ?? { measure: 'count', by: '', split: null, kind: null };
  const fieldOf = (name: string | null) => description.fields.find(one => one.name === name);
  const textOf = (one: SmartChartRow['by'] | undefined) => (one === null || one === undefined ? '' : String(one));
  return (
    <ChartExplorer
      label={label} measures={measures} dimensions={dimensions} value={shown} onChange={next => { setOwn(next); onChange?.(next); }} kinds={kinds} level={level}
      ask={JSON.stringify([search, criteria])}
      load={async ({ measure, by, split }, signal) => (await load({ ...chartQuestion(measure, by, split), search, criteria }, signal)).map((one): ExploreRow => ({ by: textOf(one.by), split: split === null ? undefined : textOf(one.split), value: one.value }))}
      nameOf={(dimension, id) => {
        const { by } = chartQuestion('count', dimension, null);
        const field = fieldOf(by.field);
        if (!field || !id) return undefined;
        if (by.step === 'month') return new Intl.DateTimeFormat(reader.language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${id}-01T00:00Z`));
        if (by.step === 'day') return id;
        return shownAs(field, field.kind === 'yesNo' ? id === 'true' : id, data.choicesOf(field), reader);
      }}
      format={(number, measure) => {
        const { measure: kind, of } = chartQuestion(measure, '', null);
        const field = fieldOf(of);
        /* An average of whole numbers is seldom one itself. */
        return field ? shownAs(kind === 'average' && !field.currency ? { ...field, decimals: Math.max(field.decimals ?? 0, 2) } : field, number, undefined, reader) : formatNumber(number, reader);
      }}
    />
  );
}
