/** @jsxImportSource react */
import { addDays, addMonths, arrowStep, daysBetween, formatLongDate, formatNumber, isRtl } from '@lozema/core';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, IconButton, useReader, useTexts, type CalendarProps } from '../index';
import { MarkShape } from '../work-calendar/MarkShape';
import type { CalendarMark, MarkKind } from '../work-calendar/work-calendar';
import { useNow } from './useNow';
import { useWords } from './words';

export interface DateStripProps extends Pick<CalendarProps, 'min' | 'max' | 'closed'> {
  /** What the days are for, such as "Day of delivery". */
  label: string;
  /** The chosen days. A period has its first and its last day, and only the first while it is being chosen. */
  value: readonly string[];
  /** The days in their order. */
  onChange: (value: readonly string[]) => void;
  /** One day, several, or a period with two presses. */
  pick?: 'day' | 'days' | 'period' | undefined;
  /** The most days in the row. A narrow place shows fewer. */
  most?: number | undefined;
  /** Special days, as in the calendar for work. */
  marks?: readonly CalendarMark[] | undefined;
  /** What the marks mean. They stand below the days. */
  kinds?: readonly MarkKind[] | undefined;
}

const FEWEST = 3;

/** Days in one row, for places where a whole month is too much. The arrows keys, the marks and the closed days are those of the calendar. */
export function DateStrip({ label, value, onChange, pick = 'day', most = 14, marks = [], kinds = [], min, max, closed }: DateStripProps): ReactNode {
  const words = useWords();
  const texts = useTexts();
  const reader = useReader();
  const id = useId();
  const { date: today } = useNow();
  const box = useRef<HTMLDivElement>(null);
  const isOutside = (date: string) => (min !== undefined && date < min) || (max !== undefined && date > max);
  const [day, setDay] = useState(() => value[0] ?? (isOutside(today) ? (min && today < min ? min : (max ?? today)) : today));
  const [count, setCount] = useState(Math.min(7, most));
  const [first, setFirst] = useState(day);
  /* The row moves only when the day leaves it. */
  const from = day < first ? day : day > addDays(first, count - 1) ? addDays(day, 1 - count) : first;
  if (from !== first) setFirst(from);

  useLayoutEffect(() => {
    const element = box.current!;
    const measure = () => {
      /* A day is as wide as it is high, or wider when there is room left. */
      const one = element.querySelector<HTMLElement>('.lz-day')!.offsetHeight + 1;
      setCount(Math.max(Math.min(FEWEST, most), Math.min(most, Math.floor(element.clientWidth / one))));
    };
    const watcher = new ResizeObserver(measure);
    measure();
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [most]);
  /* Set by a key: the focus goes along to the new day. */
  const wantsFocus = useRef(false);
  useEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    box.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
  });

  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  const say = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`));
  const days = Array.from({ length: count }, (_, at) => addDays(from, at));
  const last = days.at(-1)!;
  const whyOff = (date: string) => isOutside(date) || closed?.(date);
  const press = (date: string) => {
    setDay(date);
    if (whyOff(date)) return;
    if (pick === 'day') onChange([date]);
    else if (pick === 'days') onChange(value.includes(date) ? value.filter(one => one !== date) : [...value, date].toSorted());
    else onChange(value.length === 1 ? [value[0]!, date].toSorted() : [date]);
  };
  const turn = (by: number) => {
    setFirst(addDays(from, by * count));
    setDay(addDays(day, by * count));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const to = step ? addDays(day, step) : event.key === 'Home' ? from : event.key === 'End' ? last : event.key === 'PageUp' ? addMonths(day, -1) : event.key === 'PageDown' ? addMonths(day, 1) : null;
    if (!to) return;
    event.preventDefault();
    wantsFocus.current = true;
    setDay(to);
  };
  const isIn = (date: string) => pick === 'period' && value.length === 2 && date >= value[0]! && date <= value[1]!;
  const comma = reader.language === 'ar' ? '، ' : ', ';
  const marksOf = (date: string) => marks.filter(mark => date >= mark.from && date <= (mark.to ?? mark.from));
  const why = closed?.(day);
  const about = [...marksOf(day).map(mark => mark.text), ...(typeof why === 'string' ? [why] : [])].join(comma);
  const months = from.slice(0, 7) === last.slice(0, 7) ? say(from, { month: 'long', year: 'numeric' }) : `${say(from, { month: 'long', ...(from.slice(0, 4) === last.slice(0, 4) ? {} : { year: 'numeric' }) })} – ${say(last, { month: 'long', year: 'numeric' })}`;
  /* A period that began outside the row is said, because its first day is not to be seen. */
  const length = pick === 'period' && value.length === 2 ? `${formatLongDate(value[0]!, reader)} – ${formatLongDate(value[1]!, reader)} (${formatNumber(daysBetween(value[0]!, value[1]!) + 1, reader)})` : '';
  return (
    <section className="lz-cal-work lz-strip" aria-label={label}>
      <div className="lz-cal-head">
        <strong id={id} aria-live="polite">{months}</strong>
        <Button size="sm" disabled={Boolean(whyOff(today))} onClick={() => press(today)}>{texts.today}</Button>
      </div>
      <div className="lz-strip-row">
        <IconButton icon="back" label={words.earlier} onClick={() => turn(-1)} />
        <div ref={box}>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- the grid pattern for calendars, on a real table */}
          <table role="grid" className="lz-cal" aria-label={label} aria-describedby={id} aria-multiselectable={pick !== 'day' || undefined} onKeyDown={onKeyDown}>
            <thead>
              <tr>{days.map(date => <th key={date} scope="col" abbr={say(date, { weekday: 'long' })}>{say(date, { weekday: reader.language === 'ar' ? 'narrow' : 'short' })}</th>)}</tr>
            </thead>
            <tbody>
              <tr>
                {days.map(date => {
                  const off = whyOff(date);
                  const own = marksOf(date);
                  return (
                    <td key={date} aria-selected={value.includes(date)} className={isIn(date) ? 'lz-in-range' : undefined}>
                      <button type="button" className="lz-day" tabIndex={date === day ? 0 : -1} aria-current={date === today ? 'date' : undefined} aria-disabled={off ? true : undefined} onClick={() => press(date)}>
                        <span className="lz-sr">{[say(date, { weekday: 'long' }), formatLongDate(date, reader), own.map(mark => mark.text).join(comma), typeof off === 'string' ? off : ''].filter(Boolean).join(' ')}</span>
                        <span aria-hidden="true">{formatNumber(Number(date.slice(8)), reader)}</span>
                        {own.length ? <span className="lz-cal-marks" aria-hidden="true">{[...new Set(own.map(mark => mark.kind))].slice(0, 3).map(kind => <MarkShape key={kind} kind={kind} kinds={kinds} />)}</span> : null}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <IconButton icon="next" label={words.later} onClick={() => turn(1)} />
      </div>
      {length || about ? <p className="lz-muted lz-small">{length ? <span>{length}</span> : null}{length && about ? ' ' : ''}{about ? <span aria-hidden="true">{about}</span> : null}</p> : null}
      {kinds.length ? <ul className="lz-cal-legend" aria-label={words.legend}>{kinds.map(kind => <li key={kind.id}><span aria-hidden="true"><MarkShape kind={kind.id} kinds={kinds} /></span>{kind.text}</li>)}</ul> : null}
    </section>
  );
}
