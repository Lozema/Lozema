/** @jsxImportSource react */
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { DonutChart } from '../advanced-data/advanced-charts';
import { ChartChoice } from '../chart-choice/chart-choice';
import { BarChart, LineChart } from '../charts/charts';
import { announce, Button, Skeleton } from '../index';
import { useWords } from './words';

export interface FilterPart {
  /** The value that is chosen, such as `sent` or `2026-12-24`. */
  id: string;
  /** What people read. Without it the id, and a day in the way of the reader. Two parts of one chart need different names. */
  name?: string | undefined;
  /** How many records have it, or the sum of an amount. `null` when it is not known. */
  value: number | null;
}
export interface VisualFilter {
  /** The `id` of the filter that it stands for. Both change the same value of the page. */
  id: string;
  /** Bars for names, a line for days in their order, a donut for up to five parts of a whole. */
  kind?: 'bar' | 'line' | 'donut' | undefined;
  /** What the numbers count, such as "Orders". */
  measure: string;
  chosen: readonly string[];
  onChosen: (chosen: readonly string[]) => void;
  /** One value at most. */
  single?: boolean | undefined;
  /** What the server is asked, as text: the conditions of all the other filters. The chart loads again only when it changes, so leave out its own choice. */
  ask: string;
  /** Three to five parts for bars and donuts, the largest first. Give the signal to `fetch`: a newer question ends the one before. */
  load: (ask: string, signal: AbortSignal) => Promise<readonly FilterPart[]>;
  format?: ((value: number) => string) | undefined;
}

export interface Answer {
  ask: string;
  parts: readonly FilterPart[];
}

interface FilterChartProps {
  label: string;
  filter: VisualFilter;
  /** The last answer. The bar keeps it, so that switching to fields and back asks nothing again. */
  answer: Answer | undefined;
  onAnswer: (answer: Answer) => void;
}

/** What is chosen, over the parts of the last answer. */
function Drawn({ label, filter, parts }: { label: string; filter: VisualFilter; parts: readonly FilterPart[] }) {
  const { kind = 'bar', measure, chosen, onChosen, single, format } = filter;
  /* Bars and lines know a value by its name, the page by its id. What is chosen and not among the parts stays chosen. */
  const nameOf = ({ id, name = id }: FilterPart) => name;
  const idOf = new Map(parts.map(part => [nameOf(part), part.id]));
  const names = parts.filter(({ id }) => chosen.includes(id)).map(nameOf);
  const away = chosen.filter(id => !parts.some(part => part.id === id));
  const choose = (next: readonly string[]) => onChosen([...(single ? [] : away), ...next.map(name => idOf.get(name)!)]);
  const title = `${label}, ${measure}`;
  if (kind === 'donut') return (
    <ChartChoice list={false} label={label} chosen={chosen} onChosen={onChosen} single={single}>
      <DonutChart label={title} parts={parts.map(part => ({ id: part.id, name: nameOf(part), value: part.value ?? 0 }))} format={format} />
    </ChartChoice>
  );
  const values = { title, summary: '', axis: label, categories: parts.map(nameOf), series: [{ id: 'value', name: measure, values: parts.map(one => one.value) }], format };
  return (
    <ChartChoice list={false} label={label} chosen={names} onChosen={choose} single={single}>
      {kind === 'line' ? <LineChart {...values} height={120} /> : <BarChart {...values} />}
    </ChartChoice>
  );
}

/** One question to the server at a time. The parts before stay in view until the new ones are there. */
function Asked({ label, filter, answer, onAnswer, onAgain }: FilterChartProps & { onAgain: () => void }) {
  const words = useWords();
  const { ask, load } = filter;
  /* The question that got no answer. */
  const [lost, setLost] = useState<string | null>(null);
  const send = useEffectEvent((question: string, signal: AbortSignal) => {
    if (answer?.ask === question) return;
    load(question, signal).then(
      parts => { if (!signal.aborted) onAnswer({ ask: question, parts }); },
      () => {
        if (signal.aborted) return;
        setLost(question);
        announce(`${label}: ${words.failed}`);
      },
    );
  });
  useEffect(() => {
    const leaving = new AbortController();
    send(ask, leaving.signal);
    return () => leaving.abort();
  }, [ask]);
  const isKnown = answer?.ask === ask;
  if (!isKnown && lost === ask) return <><p>{words.failed}</p><Button size="sm" onClick={onAgain}>{words.again}</Button></>;
  return answer ? (
    <div aria-busy={!isKnown || undefined}>
      <span className="lz-muted">{filter.measure}</span>
      <Drawn label={label} filter={filter} parts={answer.parts} />
    </div>
  ) : <div aria-busy="true"><Skeleton shape="card" count={1} /></div>;
}

/** One filter as a chart, with its question to the server. */
export function FilterChart(props: FilterChartProps) {
  const [tries, setTries] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  /* The button goes away when it is pressed, so the focus moves to the place of the chart. */
  const again = () => {
    box.current?.focus();
    setTries(tries + 1);
  };
  return <div ref={box} tabIndex={-1} className="lz-filter-chart"><Asked key={tries} {...props} onAgain={again} /></div>;
}
