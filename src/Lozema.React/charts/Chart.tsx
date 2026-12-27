/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { use, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { chartChoosing, Icon, moveByArrow, useDateSettings, useReader } from '../index';
import { ChartTable } from './ChartTable';
import { areaPath, columnPath, linePath, scaleFor } from './geometry';
import { colorOf, dashes, useFills } from './marks';
import { isDay, useSaid } from './said';
import { useSeries } from './useSeries';
import { useWidth } from './useWidth';
import { useWords } from './words';

export interface ChartSeries {
  id: string;
  name: string;
  /** One for each category. `null` is a missing value; it is not zero. */
  values: readonly (number | null)[];
}
export interface ChartNote {
  at: number;
  text: string;
}
export interface ChartProps {
  title: string;
  /** What a person would say about the picture in one sentence, such as the total. It is read out. */
  summary: string;
  /** What the categories are, such as Month. The head of the first column of the table. */
  axis: string;
  /** Names, or days as `2026-12-22`. */
  categories: readonly string[];
  /** At most five. Put the rest together as Other, or draw a second chart. */
  series: readonly ChartSeries[];
  /** The full value, such as an amount with its currency. The axis shows short numbers. */
  format?: ((value: number) => string) | undefined;
  /** The categories are moments in their order. Their direction is shown and read out. */
  time?: boolean | undefined;
  onSelect?: ((place: number) => void) | undefined;
  /** A line across the chart, such as the goal of a month. Its text and value are read out and stand in the table. */
  target?: { value: number; text: string } | undefined;
  /** What explains a value, such as a campaign in this month. `at` is the place of its category, from 0. They are shown with the values and stand in the table. */
  notes?: readonly ChartNote[] | undefined;
  height?: number | undefined;
}
export interface LineChartProps extends ChartProps {
  /** Fills the space between a line and zero. Without it, only a single series without a missing value is filled. */
  area?: boolean | undefined;
}
export interface ColumnChartProps extends ChartProps {
  stacked?: boolean | undefined;
}

const TOP = 10;
const BOTTOM = 30;
const EDGE = 8;
/* About the width of one letter beside or under an axis. */
const LETTER_WIDTH = 8;
const WIDEST_COLUMN = 24;
function Chart({ title, summary, axis, categories, series, format, time = false, onSelect, target, notes = [], height = 240, kind, stacked = false, area = series.length === 1 && !series[0]!.values.includes(null) }: ColumnChartProps & LineChartProps & { kind: 'line' | 'column' }) {
  const reader = useReader();
  const { chartsLtr = false } = useDateSettings();
  const words = useWords();
  const { box, width } = useWidth();
  const { patterns, fillOf } = useFills();
  const slider = useRef<HTMLInputElement>(null);
  const { shown, none, legend } = useSeries(series, kind);
  const [active, setActive] = useState<number | null>(null);
  const choosing = use(chartChoosing);

  const pageIsRtl = reader.language === 'ar';
  const rtl = pageIsRtl && !(time && chartsLtr);
  const { said, nameOf } = useSaid(format);
  const count = categories.length;

  /* The sums of the amounts above and below zero decide the height of stacked columns. */
  const sums = stacked ? categories.flatMap((_, at) => [Math.max, Math.min].map(pick => shown.reduce((sum, { values }) => sum + pick(0, values[at] ?? 0), 0))) : shown.flatMap(one => one.values.map(value => value ?? 0));
  const ticks = scaleFor(target ? [...sums, target.value] : sums);
  const tickTexts = ticks.map(tick => formatNumber(tick, reader, { notation: 'compact', maximumFractionDigits: 2 }));
  const gutter = Math.max(...tickTexts.map(text => text.length)) * LETTER_WIDTH + EDGE;
  const inner = width - gutter - EDGE;
  const band = inner / count;
  const nameWidth = Math.max(...categories.map(category => (isDay(category) ? 5 : category.length))) * LETTER_WIDTH + EDGE;
  /* The first and the last name of a line stand half outside its ends. */
  const inset = Math.max(EDGE, nameWidth / 2 - EDGE);
  /* Counted from the side where reading starts, then turned over for the drawing. */
  const along = (at: number) => gutter + (kind === 'column' ? band * (at + 0.5) : count > 1 ? inset + ((inner - 2 * inset) * at) / (count - 1) : inner / 2);
  const turned = (from: number) => (rtl ? width - from : from);
  const x = (at: number) => turned(along(at));
  const low = ticks[0]!;
  const high = ticks.at(-1)!;
  const y = (value: number) => TOP + ((high - value) / (high - low)) * (height - TOP - BOTTOM);
  /** A line from side to side at the height of a value. */
  const across = (value: number) => `M${turned(gutter)} ${y(value)}H${turned(width - EDGE)}`;
  const direction = pageIsRtl ? 'rtl' : 'ltr';
  const every = Math.ceil(count / Math.max(1, Math.floor(inner / nameWidth)));

  const show = (event: PointerEvent<HTMLDivElement>) => {
    const from = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const near = categories.reduce((best, _, at) => (Math.abs(x(at) - from) < Math.abs(x(best) - from) ? at : best), 0);
    setActive(near);
    return near;
  };
  const press = (event: KeyboardEvent<HTMLInputElement>) => {
    moveByArrow(event);
    if (event.key === 'Escape') setActive(null);
    if (event.key !== 'Enter' || active === null) return;
    if (choosing) choosing.press(categories[active]!);
    else onSelect?.(active);
  };

  const noteAt = (at: number | null) => notes.filter(note => note.at === at).map(note => note.text).join(' ');
  const wide = Math.min(WIDEST_COLUMN, (band * 0.7) / (stacked ? 1 : shown.length));
  const columnsAt = (at: number) => {
    /* How far the columns reach above and below zero. */
    const heights: Record<number, number> = {};
    return shown.map(({ id, place, values }, index) => {
      const value = values[at];
      if (!value) return null;
      const sign = Math.sign(value);
      const start = (stacked && heights[sign]) || 0;
      heights[sign] = start + value;
      const [from, to] = [y(start), y(start + value)];
      const isEnd = !stacked || !shown.slice(index + 1).some(one => (one.values[at] ?? 0) * sign > 0);
      const middle = stacked ? 0 : (index - (shown.length - 1) / 2) * wide * (rtl ? -1 : 1);
      /* Two pixels of the page between neighbors, and never less than a visible line for a small value. */
      const tip = Math.abs(from - to) < 2 ? from - sign * 2 : to + (isEnd ? 0 : sign * 2);
      return <path key={id} d={columnPath(x(at) + middle - wide / 2 + 1, Math.max(1, wide - 2), from, tip, isEnd)} fill={fillOf(place)} />;
    });
  };

  if (none || !count) return none;
  const start = time ? count - 1 : 0;
  const ends = [categories[0]!, categories.at(-1)!].map(nameOf);
  const tipStart = pageIsRtl ? width - x(active ?? 0) : x(active ?? 0);
  const tipSide = tipStart > width / 2 ? { insetInlineEnd: width - tipStart + EDGE } : { insetInlineStart: tipStart + EDGE };
  return (
    <figure className="lz-chart">
      {legend}
      <div
        ref={box}
        className={onSelect ? 'lz-chart-plot lz-chart-opens' : 'lz-chart-plot'}
        onPointerMove={show}
        onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null); }}
        onPointerDown={event => {
          show(event);
          /* Keeps the reading open under a finger until something else is touched. Safari would then send no click after a tap, so a chart to choose from does this itself. */
          if (!choosing) event.preventDefault();
          slider.current?.focus({ preventScroll: true });
        }}
        onPointerUp={event => { if (event.pointerType === 'mouse') onSelect?.(show(event)); }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}. ${summary}${target ? ` ${target.text}: ${said(target.value)}.` : ''}${time ? ` ${rtl ? words.leftward : words.rightward}: ${ends.join(' - ')}.` : ''}`}>
          {patterns}
          {ticks.map(tick => <path key={tick} d={across(tick)} className={tick ? 'lz-chart-grid' : 'lz-chart-zero'} />)}
          {ticks.map((tick, at) => <text key={tick} x={turned(gutter - EDGE)} y={y(tick)} dy="0.35em" direction={direction} textAnchor={rtl === pageIsRtl ? 'end' : 'start'}>{tickTexts[at]}</text>)}
          {categories.map((category, at) => (at % every ? null : <text key={category} x={x(at)} y={height - EDGE} textAnchor="middle">{isDay(category) ? nameOf(category).slice(0, 5) : category}</text>))}
          {active === null ? null : kind === 'line' ? <path d={`M${x(active)} ${TOP}V${height - BOTTOM}`} className="lz-chart-here" /> : <rect x={x(active) - band / 2} y={TOP} width={band} height={height - TOP - BOTTOM} className="lz-chart-band" />}
          {kind === 'column' ? categories.map((category, at) => <g key={category}>{columnsAt(at)}</g>) : shown.map(({ id, place, values }) => {
            const path = linePath(categories.map((_, at) => (typeof values[at] === 'number' ? [x(at), y(values[at])] : null)));
            const value = values[active ?? -1];
            return (
              <g key={id}>
                {area ? <path d={areaPath(path, y(0))} fill={colorOf(place)} className="lz-chart-area" /> : null}
                <path d={path} className="lz-chart-line" stroke={colorOf(place)} strokeDasharray={dashes[place]} />
                {typeof value === 'number' ? <circle cx={x(active!)} cy={y(value)} r="5" fill={colorOf(place)} className="lz-chart-dot" /> : null}
              </g>
            );
          })}
          {choosing?.over(categories, x, turned(gutter), turned(width - EDGE), TOP, height - BOTTOM)}
          {/* A flag at the top of its category, clear of every line and column. */}
          {categories.map((category, at) => (noteAt(at) ? <path key={category} d={`M${x(at)} ${height - BOTTOM}V${TOP}M${x(at) - 5} ${TOP - 9}h10v7l-5 5l-5 -5z`} className="lz-chart-note" /> : null))}
          {target ? <path d={across(target.value)} className="lz-chart-target" /> : null}
          {/* At the start of the reading, above the line, or below it where there is no room. The letters of Firefox reach ten pixels below their line. */}
          {target ? (
              <text x={turned(gutter + EDGE)} y={y(target.value) + (y(target.value) < TOP * 2 ? 16 : -11)} direction={direction} textAnchor={rtl === pageIsRtl ? 'start' : 'end'} className="lz-chart-target-text">{target.text}</text>
          ) : null}
        </svg>
        {/* The real control: arrow keys, Home and End, and the words for a screen reader. */}
        <input
          ref={slider}
          type="range"
          dir={rtl ? 'rtl' : 'ltr'}
          max={count - 1}
          value={active ?? start}
          aria-label={`${words.read}: ${title}`}
          aria-valuetext={active === null ? words.read : `${nameOf(categories[active]!)}${choosing?.said(categories[active]!) ?? ''}: ${shown.map(({ name, values }) => `${name} ${said(values[active])}`).join(', ')}${noteAt(active) ? `. ${noteAt(active)}` : ''}`}
          onChange={event => setActive(event.target.valueAsNumber)}
          onFocus={() => setActive(now => now ?? start)}
          onBlur={() => setActive(null)}
          onKeyDown={press}
        />
        {active === null ? null : (
          <div className="lz-chart-tip" style={tipSide} aria-hidden="true">
            <bdi>{nameOf(categories[active]!)}</bdi>
            {noteAt(active) ? <p><bdi>{noteAt(active)}</bdi></p> : null}
            {shown.map(({ id, place, name, values }) => (
              <div key={id}>
                <svg width="16" height="8"><path d="M1 4H15" className="lz-chart-line" stroke={colorOf(place)} strokeDasharray={kind === 'line' ? dashes[place] : undefined} /></svg>
                <strong><bdi className="lz-num">{said(values[active])}</bdi></strong>
                {series.length > 1 ? <bdi className="lz-muted">{name}</bdi> : null}
              </div>
            ))}
          </div>
        )}
      </div>
      {time ? (
        <div className="lz-chart-time" dir={rtl ? 'rtl' : 'ltr'} aria-hidden="true">
          <span dir={direction}>{words.oldest} <bdi className="lz-num">{ends[0]}</bdi></span>
          <hr />
          <Icon name="next" />
          <span dir={direction}>{words.latest} <bdi className="lz-num">{ends[1]}</bdi></span>
        </div>
      ) : null}
      <ChartTable title={title} axis={axis} categories={categories} series={series} format={format} target={target} notes={notes} />
    </figure>
  );
}

/** Compares values. Series stand side by side, or on each other with `stacked` when their sum means something. */
export function ColumnChart(props: ColumnChartProps) {
  return <Chart {...props} kind="column" />;
}

/** Shows change over time. A missing value is a gap in the line. */
export function LineChart(props: LineChartProps) {
  return <Chart time {...props} kind="line" />;
}
