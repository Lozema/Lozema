/** @jsxImportSource react */
import { addDays, addMonths, arrowStep, formatHijri, formatLongDate, formatNumber, isRtl, monthWeeks, weekStart as startOfWeek } from '@lozema/core';
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, IconButton } from '../actions/Button';
import { useDateSettings, useReader, useTexts } from '../shared/reader';
import { classes } from '../shared/styles';
import { isOutside, useToday, type DayLimits } from './useDates';

export interface CalendarProps extends DayLimits {
  value: string | null;
  onChange: (value: string) => void;
  /** Days from here to there are marked, both included. */
  range?: { from: string | null; to: string | null } | undefined;
  /** Several separate days. A press on a chosen one is for the page to take it back. */
  days?: readonly string[] | undefined;
}

/** One month. Arrow keys move by day and week, Home and End within the week, PageUp and PageDown by month, with Shift by year. */
export function Calendar({ value, onChange, range, days: chosen, min, max, closed }: CalendarProps) {
  const reader = useReader();
  const texts = useTexts();
  const { weekStart = 0, hijri } = useDateSettings();
  const today = useToday();
  const titleId = useId();
  const table = useRef<HTMLTableElement>(null);
  const [day, setDay] = useState(() => value ?? (isOutside(today, { min, max }) ? (min && today < min ? min : (max ?? today)) : today));
  /* Set by a key: the focus goes along to the new day, also into another month. */
  const wantsFocus = useRef(false);
  useLayoutEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    table.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
  });

  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  const say = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`));
  const move = (to: string) => {
    wantsFocus.current = true;
    setDay(to);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const { key, shiftKey } = event;
    const step = arrowStep(key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const first = startOfWeek(day, weekStart);
    const to = step ? addDays(day, step) : key === 'ArrowUp' ? addDays(day, -7) : key === 'ArrowDown' ? addDays(day, 7) : key === 'PageUp' ? addMonths(day, shiftKey ? -12 : -1) : key === 'PageDown' ? addMonths(day, shiftKey ? 12 : 1) : key === 'Home' ? first : key === 'End' ? addDays(first, 6) : null;
    if (!to) return;
    event.preventDefault();
    move(to);
  };
  const isInRange = (date: string) => Boolean(range?.from && range.to && date >= range.from && date <= range.to);
  const isChosen = (date: string) => date === value || date === range?.from || date === range?.to || Boolean(chosen?.includes(date));
  /* A text is the reason. `true` alone is not shown by React. */
  const whyOff = (date: string) => isOutside(date, { min, max }) || closed?.(date);
  const reason = whyOff(day);
  const week = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(day, weekStart), i));
  return (
    <>
      <div className="lz-cal-head">
        <IconButton icon="back" label={texts.previousMonth} onClick={() => setDay(addMonths(day, -1))} />
        <strong id={titleId} aria-live="polite">
          {say(day, { month: 'long', year: 'numeric' })}
        </strong>
        <IconButton icon="next" label={texts.nextMonth} onClick={() => setDay(addMonths(day, 1))} />
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- the grid pattern for calendars, on a real table */}
      <table ref={table} role="grid" aria-labelledby={titleId} className="lz-cal" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {week.map(date => (
              <th key={date} scope="col" abbr={say(date, { weekday: 'long' })}>
                {say(date, { weekday: reader.language === 'ar' ? 'narrow' : 'short' })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(day, weekStart).map(days => (
            <tr key={days.find(Boolean)}>
              {days.map((date, index) =>
                date === null ? (
                  // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a day of another month: nothing to name
                  <td key={index} />
                ) : (
                  <td key={index} aria-selected={isChosen(date)} className={isInRange(date) ? 'lz-in-range' : undefined}>
                    <button type="button" className="lz-day" tabIndex={date === day ? 0 : -1} aria-current={date === today ? 'date' : undefined} aria-disabled={whyOff(date) ? true : undefined} onClick={() => (whyOff(date) ? setDay(date) : onChange(date))}>
                      <span className="lz-sr">{classes(say(date, { weekday: 'long' }), formatLongDate(date, reader), hijri && `(${formatHijri(date, reader)})`)} {whyOff(date)}</span>
                      <span aria-hidden="true">{formatNumber(Number(date.slice(8)), reader)}</span>
                      {hijri ? <small aria-hidden="true">{new Intl.DateTimeFormat(`en-u-ca-islamic-umalqura-nu-${reader.digits ?? 'latn'}`, { day: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(`${date}T00:00Z`)).find(part => part.type === 'day')?.value}</small> : null}
                    </button>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="lz-cal-head">
        <Button size="sm" disabled={Boolean(whyOff(today))} onClick={() => onChange(today)}>
          {texts.today}
        </Button>
        {typeof reason === 'string' ? <span className="lz-muted lz-small" aria-hidden="true">{reason}</span> : null}
        {hijri ? <bdi className="lz-muted lz-small">{formatHijri(day, reader)}</bdi> : null}
      </div>
    </>
  );
}
