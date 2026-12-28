/** @jsxImportSource react */
import { formatDate, formatNumber } from '@lozema/core';
import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react';
import { ChartFrame } from '../chart-frame/chart-frame';
import { announce, Button, Callout, EmptyState, Field, Select, Skeleton, useReader } from '../index';
import { dimensionsOf, isSameField, KINDS, type Exploration, type ExploreDimension, type ExploreKind, type ExploreMeasure } from './exploration';
import { choiceOf, valuesOf, type ExploreRow } from './kinds';
import { useWords } from './words';

const ExplorerChart = lazy(async () => ({ default: (await import('./ExplorerChart')).ExplorerChart }));
const DAY = /^\d{4}-\d\d-\d\d$/;

export type ExploreQuestion = Pick<Exploration, 'measure' | 'by' | 'split'>;
export interface ChartExplorerProps {
  /** What the numbers are about: "Orders". It names the group of choices. */
  label: string;
  /** What this person may see. The server makes the list, and checks each question again. */
  measures: readonly ExploreMeasure[];
  dimensions: readonly ExploreDimension[];
  /** The page keeps it, in its address or in a saved view. `readExploration` reads it again. */
  value: Exploration;
  onChange: (value: Exploration) => void;
  /** The answer of the server to a question. Give the signal to `fetch`: a newer question ends the one before. */
  load: (question: ExploreQuestion, signal: AbortSignal) => Promise<readonly ExploreRow[]>;
  /** What else the answer depends on, such as the period, as text. The numbers load again when it changes. */
  ask?: string | undefined;
  /** What people read for a value of a dimension. Without it the value itself, and a day in the way of the reader. */
  nameOf?: ((dimension: string, value: string) => string | undefined) | undefined;
  /** Writes a value, such as an amount of money. */
  format?: ((value: number, measure: string) => string) | undefined;
  /** The kinds that people can choose at all. */
  kinds?: readonly ExploreKind[] | undefined;
  /** The heading of the chart, to fit those of the page. */
  level?: 2 | 3 | undefined;
}

interface Answer { key: string; question: ExploreQuestion; rows: readonly ExploreRow[] }

/** People choose what is counted and by what, and see it as a chart that is right for these numbers. What would mislead is not offered, and the reason is said. */
export function ChartExplorer({ label, measures, dimensions, value, onChange, load, ask = '', nameOf, format, kinds = KINDS, level = 3 }: ChartExplorerProps) {
  const words = useWords();
  const reader = useReader();
  const box = useRef<HTMLDivElement>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  /* The question that got no answer. */
  const [lost, setLost] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const { measure, by, split } = value;
  const key = JSON.stringify([measure, by, split, ask]);
  const chosen = measures.find(one => one.id === measure);
  const open = dimensionsOf(chosen, dimensions);
  const isOffered = chosen !== undefined && open.some(one => one.id === by) && (split === null || open.some(one => one.id === split));

  const titleOf = (question: ExploreQuestion) => {
    const parts = [measures.find(one => one.id === question.measure)?.title, ...[question.by, question.split].map(id => dimensions.find(one => one.id === id)?.title)].map(part => part ?? '');
    return (question.split === null ? words.title : words.titleSplit).replace(/[#$%]/g, sign => parts['#$%'.indexOf(sign)]!);
  };
  const send = useEffectEvent((signal: AbortSignal) => {
    const question = { measure, by, split };
    load(question, signal).then(
      rows => {
        if (signal.aborted) return;
        if (answer) announce(titleOf(question));
        setAnswer({ key, question, rows });
        setLost(null);
      },
      () => {
        if (signal.aborted) return;
        setLost(`${key} ${tries}`);
        announce(words.failed);
      },
    );
  });
  const turn = `${key} ${tries}`;
  useEffect(() => {
    if (!isOffered || !turn) return undefined;
    const leaving = new AbortController();
    send(leaving.signal);
    return () => leaving.abort();
  }, [turn, isOffered]);

  if (!isOffered) return <EmptyState kind="noAccess" title={words.noMeasure} text={words.noMeasureText} />;
  const hasFailed = lost === turn;
  /* The numbers before stay until the new ones come, with their own names. */
  const drawnBy = dimensions.find(one => one.id === answer?.question.by);
  const drawnMeasure = measures.find(one => one.id === answer?.question.measure);
  const shown = answer && drawnBy && drawnMeasure ? { ...answer, by: drawnBy, measure: drawnMeasure, values: valuesOf(answer.rows, drawnBy, drawnMeasure) } : null;
  const choice = shown?.rows.length ? choiceOf(value.kind, kinds, shown.values, shown.by, shown.measure, shown.question.split !== null) : null;
  const against = choice?.refused.find(one => one.kind === value.kind);
  const read = (dimension: string, id: string) => (id === '' ? words.empty : nameOf?.(dimension, id) ?? id);
  const say = (dimension: string, id: string) => { const name = read(dimension, id); return DAY.test(name) ? formatDate(name, reader) : name; };
  const write = (number: number) => (format && shown ? format(number, shown.measure.id) : formatNumber(number, reader));
  const highest = () => {
    if (!shown) return '';
    const all = shown.values.series.flatMap(one => one.values.map((number, at) => ({ number, name: `${say(shown.by.id, shown.values.categories[at]!)}${one.id && shown.question.split ? `, ${say(shown.question.split, one.id)}` : ''}` })));
    const top = all.reduce<(typeof all)[number] | null>((best, one) => (one.number !== null && (best === null || one.number > best.number!) ? one : best), null);
    return top ? words.summary.replace(/[#$]/g, sign => (sign === '#' ? top.name : write(top.number!))) : '';
  };
  const change = (part: Partial<Exploration>) => onChange({ ...value, ...part });
  const chooseMeasure = (next: string) => {
    const left = dimensionsOf(measures.find(one => one.id === next), dimensions);
    const first = left.find(one => one.id === by) ?? left[0];
    if (first) change({ measure: next, by: first.id, split: left.some(one => one.id === split && !isSameField(one, first)) ? split : null });
  };
  const now = open.find(one => one.id === by);
  const items = (without: ExploreDimension | undefined) => open.filter(one => !without || !isSameField(one, without)).map(one => ({ value: one.id, text: one.title }));
  const auto = choice?.kind ? `${words.auto} (${words.kinds[choice.kind]})` : words.auto;
  return (
    <div className="lz-explorer" ref={box} tabIndex={-1}>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset cannot be laid out as a grid in every browser */}
      <div className="lz-explorer-fields" role="group" aria-label={label}>
        <Field label={words.measure}><Select required value={measure} items={measures.map(one => ({ value: one.id, text: one.title }))} onChange={next => { if (next) chooseMeasure(next); }} /></Field>
        {/* Two dimensions that are the same change places. */}
        <Field label={words.by}><Select required value={by} items={items(undefined)} onChange={next => {
          const [to, other] = [next, split].map(id => open.find(one => one.id === id));
          if (to) change({ by: to.id, split: to === other ? by : other && !isSameField(to, other) ? other.id : null });
        }} /></Field>
        <Field label={words.split}><Select value={split ?? ''} items={[{ value: '', text: words.none }, ...items(now)]} onChange={next => change({ split: next || null })} /></Field>
        <Field label={words.kind}><Select required value={against || value.kind === null ? '' : value.kind} items={[{ value: '', text: auto }, ...(choice?.offered ?? (value.kind ? [value.kind] : [])).map(kind => ({ value: kind, text: words.kinds[kind] }))]} onChange={next => change({ kind: KINDS.find(kind => kind === next) ?? null })} /></Field>
      </div>
      {against ? <Callout tone="info" announce title={words.instead.replace('#', () => words.kinds[against.kind])}>{words.reasons[against.reason]}</Callout> : null}
      {hasFailed ? (
        <Callout tone="danger" title={words.failed} actions={<Button size="sm" onClick={() => {
          /* The button goes away, so the focus stays with the explorer. */
          box.current?.focus();
          setTries(tries + 1);
        }}>{words.again}</Button>} />
      ) : shown === null ? <div aria-busy="true" className="lz-explorer-place"><Skeleton shape="card" count={1} /></div> : !shown.rows.length ? <EmptyState kind="noResults" level={level} /> : choice?.kind ? (
        <ChartFrame title={titleOf(shown.question)} level={level} loading={shown.key !== key}>
          {({ height }) => (
            <Suspense fallback={<div className="lz-explorer-place" aria-busy="true"><Skeleton shape="card" count={1} /></div>}>
              <ExplorerChart
                kind={choice.kind!} values={shown.values} title={titleOf(shown.question)} summary={highest()} axis={shown.by.title} isTime={shown.by.type === 'time'} measure={shown.measure.title} format={write} height={height}
                nameOf={choice.kind === 'heatmap' || choice.kind === 'donut' ? id => say(shown.by.id, id) : id => read(shown.by.id, id)} splitName={id => say(shown.question.split ?? '', id)}
              />
            </Suspense>
          )}
        </ChartFrame>
      ) : <EmptyState kind="noResults" level={level} title={words.nothing} text={words.nothingText} />}
      {shown?.values.left ? <p className="lz-muted">{words.left.replace(/[#$]/g, sign => formatNumber(shown.values.categories.length + (sign === '$' ? shown.values.left : 0), reader))}</p> : null}
      {choice?.refused.length ? (
        <section className="lz-explorer-refused" aria-label={words.refused}>
          <p>{words.refused}</p>
          <ul>{choice.refused.map(({ kind, reason }) => <li key={kind}><strong>{words.kinds[kind]}:</strong> {words.reasons[reason]}</li>)}</ul>
        </section>
      ) : null}
    </div>
  );
}
