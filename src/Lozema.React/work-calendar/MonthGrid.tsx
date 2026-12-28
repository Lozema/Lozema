/** @jsxImportSource react */
import { addDays, arrowStep, daysBetween, formatLongDate, formatNumber, fromMoment, isRtl, weekStart as startOfWeek } from '@lozema/core';
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, IconButton, useDateSettings, useReader, useTexts, type CalendarProps } from '../index';
import { MarkShape } from './MarkShape';
import { gregorianMonths, hijriMonths, weeksOf } from './months';
import { hijriDate, hijriMonthName, hijriOf } from './umalqura';
import { useWords } from './words';

export interface CalendarMark {
  /** The day, or the first of several. */
  from: string;
  to?: string | undefined;
  /** What it is, such as the name of the holiday. It is shown and read out with the day. */
  text: string;
  /** The `id` of one of the `kinds`. */
  kind: string;
}
export interface MarkKind {
  id: string;
  text: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | undefined;
}
export interface WorkCalendarProps extends Omit<CalendarProps, 'onChange'> {
  /** The day that was chosen, twice, or with `pick="week"` the first and the last day of the week. */
  onChange: (from: string, to: string) => void;
  /** A press takes the whole week. It begins on the first day of the week in the settings. */
  pick?: 'day' | 'week' | undefined;
  /** Whose months are shown. The other calendar stands smaller beside it. Values stay Gregorian days. */
  calendar?: 'gregorian' | 'hijri' | undefined;
  /** Special days, such as holidays. */
  marks?: readonly CalendarMark[] | undefined;
  /** What the marks mean. Each kind has its own shape, up to five, and they stand below the calendar. */
  kinds?: readonly MarkKind[] | undefined;
  /** Runs at the start and when other months are shown, with their first and last day, to load what is marked. */
  onPeriod?: ((period: { from: string; to: string }) => void) | undefined;
}

const formats = new Map<string, Intl.DateTimeFormat>();
/* Making a format is slow, and a month asks for two in each cell. */
const formatOf = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const key = `${locale} ${Object.values(options).join(' ')} ${Object.keys(options).join(' ')}`;
  const format = formats.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  formats.set(key, format);
  return format;
};
const at = (date: string) => new Date(`${date}T00:00Z`);
const outside = (date: string, min: string | undefined, max: string | undefined) => (min !== undefined && date < min) || (max !== undefined && date > max);
/** As in ISO 8601: a week belongs to the year of its Thursday. */
const numberOf = (first: string) => {
  const thursday = addDays(first, (4 - at(first).getUTCDay() + 7) % 7);
  return Math.floor(daysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1;
};

/** Renewed every minute, so that a page left open over midnight is right. */
const useToday = (fixed: string | undefined, timeZone: string | undefined) => {
  const [present, setPresent] = useState(() => new Date().toISOString());
  useEffect(() => {
    if (fixed) return undefined;
    const timer = setInterval(() => setPresent(new Date().toISOString()), 60_000);
    return () => clearInterval(timer);
  }, [fixed]);
  return fromMoment(fixed ?? present, timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone).date;
};

/** A calendar for work: a day or a whole week, special days with their meaning, and months of the Hijri or the Gregorian calendar. */
export function WorkCalendar({ value, onChange, pick = 'day', calendar = 'gregorian', marks = [], kinds = [], range, days: chosen, twoMonths = false, min, max, closed, onPeriod }: WorkCalendarProps) {
  const reader = useReader();
  const texts = useTexts();
  const words = useWords();
  const { weekStart = 0, hijri = false, weekNumbers = false, now, timeZone } = useDateSettings();
  const today = useToday(now, timeZone);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const isHijri = calendar === 'hijri';
  const months = isHijri ? hijriMonths : gregorianMonths;
  const hasOther = isHijri || hijri;
  const [day, setDay] = useState(() => value ?? (outside(today, min, max) ? (min && today < min ? min : (max ?? today)) : today));
  /* The first month that is shown. It moves only when the day leaves what is shown. */
  const [first, setFirst] = useState(day);
  const shown = months.start(day);
  const count = twoMonths ? 2 : 1;
  const start = months.start(first);
  const from = shown < start ? shown : shown > months.add(start, count - 1) ? months.add(shown, 1 - count) : start;
  if (from !== first) setFirst(from);
  const until = addDays(months.add(from, count), -1);
  const tell = useEffectEvent((period: { from: string; to: string }) => onPeriod?.(period));
  useEffect(() => tell({ from, to: until }), [from, until]);
  /* Set by a key: the focus goes along to the new day, also into another month. */
  const wantsFocus = useRef(false);
  useLayoutEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    box.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
  });

  const digits = reader.digits ?? 'latn';
  const say = (date: string, options: Intl.DateTimeFormatOptions) => formatOf(`${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${digits}`, options).format(at(date));
  const numberIn = (date: string, inHijri: boolean) => formatNumber(inHijri ? hijriOf(date).day : Number(date.slice(8)), reader);
  const monthName = (date: string, inHijri: boolean) => (inHijri ? hijriMonthName(date, reader) : say(date, { month: 'long', year: 'numeric' }));
  const otherMonths = (month: string) => [...new Set([month, addDays(months.add(month, 1), -1)].map(date => monthName(date, !isHijri)))].join(' – ');

  const weekOf = (date: string) => {
    const begins = startOfWeek(date, weekStart);
    return Array.from({ length: 7 }, (_, index) => addDays(begins, index));
  };
  const whyDay = (date: string) => outside(date, min, max) || closed?.(date);
  /* A week can be chosen as long as one of its days can. */
  const whyOff = (date: string) => (pick === 'day' ? whyDay(date) : weekOf(date).every(whyDay));
  const press = (date: string) => {
    setDay(date);
    if (whyOff(date)) return;
    const week = weekOf(date);
    if (pick === 'week') onChange(week[0]!, week[6]!);
    else onChange(date, date);
  };
  const move = (to: string) => {
    wantsFocus.current = true;
    setDay(to);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const { key, shiftKey } = event;
    const step = arrowStep(key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const week = weekOf(day);
    const far = shiftKey ? 12 : 1;
    const to = step ? addDays(day, step) : key === 'ArrowUp' ? addDays(day, -7) : key === 'ArrowDown' ? addDays(day, 7) : key === 'PageUp' ? months.add(day, -far) : key === 'PageDown' ? months.add(day, far) : key === 'Home' ? week[0]! : key === 'End' ? week[6]! : null;
    if (!to) return;
    event.preventDefault();
    move(to);
  };
  const turn = (by: number) => {
    setFirst(months.add(from, by));
    setDay(months.add(day, by));
  };

  const picked = value && pick === 'week' ? weekOf(value) : [value];
  const isChosen = (date: string) => picked.includes(date) || date === range?.from || date === range?.to || Boolean(chosen?.includes(date));
  const isInRange = (date: string) => Boolean(range?.from && range.to && date >= range.from && date <= range.to);
  const marksOf = (date: string) => marks.filter(mark => date >= mark.from && date <= (mark.to ?? mark.from));
  const shapeOf = (kind: string) => <MarkShape key={kind} kind={kind} kinds={kinds} />;
  const why = closed?.(day);
  const about = [...marksOf(day).map(mark => mark.text), ...(typeof why === 'string' ? [why] : [])].join(reader.language === 'ar' ? '، ' : ', ');

  return (
    <div className="lz-cal-work" data-pick={pick}>
      <div ref={box} className={twoMonths ? 'lz-cal-pair' : undefined}>
        {Array.from({ length: count }, (_, index) => months.add(from, index)).map((month, index) => (
          <div key={index}>
            <div className="lz-cal-head">
              {index ? <span className="lz-day" /> : <IconButton icon="back" label={texts.previousMonth} onClick={() => turn(-1)} />}
              <span className="lz-cal-names">
                <strong id={`${id}-${index}`} aria-live="polite">{monthName(month, isHijri)}</strong>
                {hasOther ? <small className="lz-muted">{otherMonths(month)}</small> : null}
              </span>
              {index < count - 1 ? <span className="lz-day" /> : <IconButton icon="next" label={texts.nextMonth} onClick={() => turn(1)} />}
            </div>
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- the grid pattern for calendars, on a real table */}
            <table role="grid" aria-labelledby={`${id}-${index}`} aria-multiselectable={pick === 'week' || undefined} className="lz-cal" onKeyDown={onKeyDown}>
              <thead>
                <tr>
                  {weekNumbers ? <th scope="col" className="lz-cal-week">{words.week}</th> : null}
                  {weekOf(day).map(date => <th key={date} scope="col" abbr={say(date, { weekday: 'long' })}>{say(date, { weekday: reader.language === 'ar' ? 'narrow' : 'short' })}</th>)}
                </tr>
              </thead>
              <tbody>
                {weeksOf(month, months, weekStart).map(week => {
                  const some = week.find(date => date !== null)!;
                  const number = formatNumber(numberOf(startOfWeek(some, weekStart)), reader);
                  return (
                    <tr key={some}>
                      {weekNumbers ? <th scope="row" className="lz-cal-week" abbr={`${words.week} ${number}`}><bdi className="lz-num">{number}</bdi></th> : null}
                      {week.map((date, column) => {
                        /* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a day of another month: nothing to name */
                        if (date === null) return <td key={column} />;
                        const off = whyOff(date);
                        const own = marksOf(date);
                        const names = own.map(mark => mark.text).join(reader.language === 'ar' ? '، ' : ', ');
                        const ends = weekOf(date);
                        return (
                          <td key={column} aria-selected={isChosen(date)} className={isInRange(date) ? 'lz-in-range' : undefined}>
                            <button type="button" className="lz-day" title={names || undefined} tabIndex={date === day ? 0 : -1} aria-current={date === today ? 'date' : undefined} aria-disabled={off ? true : undefined} onClick={() => press(date)}>
                              <span className="lz-sr">
                                {[
                                  say(date, { weekday: 'long' }), isHijri ? hijriDate(date, reader) : formatLongDate(date, reader),
                                  hasOther ? `(${isHijri ? formatLongDate(date, reader) : hijriDate(date, reader)})` : '',
                                  pick === 'week' ? words.wholeWeek.replace('#', formatLongDate(ends[0]!, reader)).replace('#', formatLongDate(ends[6]!, reader)) : '', names, typeof off === 'string' ? off : '',
                                ].filter(Boolean).join(' ')}
                              </span>
                              <span aria-hidden="true">{numberIn(date, isHijri)}</span>
                              {hasOther ? <small aria-hidden="true">{numberIn(date, !isHijri)}</small> : null}
                              {own.length ? <span className="lz-cal-marks" aria-hidden="true">{[...new Set(own.map(mark => mark.kind))].slice(0, 3).map(shapeOf)}</span> : null}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <div className="lz-cal-head">
        <Button size="sm" disabled={Boolean(whyOff(today))} onClick={() => press(today)}>{pick === 'week' ? words.thisWeek : texts.today}</Button>
        {about ? <span className="lz-muted lz-small" aria-hidden="true">{about}</span> : null}
      </div>
      {kinds.length ? <ul className="lz-cal-legend" aria-label={words.legend}>{kinds.map(kind => <li key={kind.id}><span aria-hidden="true">{shapeOf(kind.id)}</span>{kind.text}</li>)}</ul> : null}
    </div>
  );
}

/** Hijri months in every date field of an application: `dates={{ calendar: HijriCalendar }}` on `LozemaProvider`. */
export function HijriCalendar(props: CalendarProps) {
  return <WorkCalendar {...props} calendar="hijri" />;
}
