/** @jsxImportSource react */
import { addDays, addMonths, arrowStep, daysBetween, formatClock, formatCount, formatLongDate, formatNumber, fromMoment, isRtl, minutesOf, timeOf, type Weekday } from '@lozema/core';
import { lazy, Suspense, useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { announce, Badge, Button, EmptyState, IconButton, PopoverButton, SegmentedControl, Skeleton, Spinner, useDateSettings, useReader } from '../index';
import { classes } from '../shared/styles';
import { FULL_DAY, hoursOf, isSame, lanesOf, momentsOf, periodOf, shifted, takingsOf, type SchedulerChange, type SchedulerDay, type SchedulerEvent, type SchedulerPeriod, type SchedulerRow, type SchedulerView, type SchedulerWork, type Taking } from './hours';
import type { Wish } from './pullEvents';
import { eventCount, useWords } from './words';

const load = () => import('./EventDetails');
const EventDetails = lazy(async () => ({ default: (await load()).EventDetails }));

export interface SchedulerProps {
  /** What is planned, such as "Shifts of the warehouse". */
  label: string;
  /** People, rooms or machines. */
  rows: readonly SchedulerRow[];
  /** Those of the period that is shown. Others do no harm. */
  events: readonly SchedulerEvent[];
  view: SchedulerView;
  /** Those that can be chosen. The month is there only when it is named. */
  views?: readonly SchedulerView[] | undefined;
  onViewChange: (view: SchedulerView) => void;
  /** Any day of the period. */
  date: string;
  onDateChange: (date: string) => void;
  /** Runs at the start and when other days are shown, to load their events. */
  onPeriod?: ((period: SchedulerPeriod) => void) | undefined;
  /** An event was given another time or row. Give it back at its new place, or leave it where it was. */
  onChange?: ((change: SchedulerChange) => void) | undefined;
  /** Lets an event be copied: from its details, or by holding Ctrl or Alt while it is pulled. Add the copy as an event with an `id` of its own. */
  onCopy?: ((copy: SchedulerChange) => void) | undefined;
  /** Shows a button in every row that starts a new event. */
  onAdd?: ((place: { row: string; day: string }) => void) | undefined;
  /** The hours of work, by the clocks of the page. Other hours show when something takes place there. A row can have hours of its own. */
  work?: SchedulerWork | undefined;
  /** Holidays, days off of one row, and days with something to say. */
  specialDays?: readonly SchedulerDay[] | undefined;
  /** What the colors of the events mean. */
  legend?: readonly { tone: NonNullable<SchedulerEvent['tone']>; text: string }[] | undefined;
  /** The minutes of one step when an event is moved. */
  step?: 5 | 10 | 15 | 30 | 60 | undefined;
  /** Everything can be read and nothing moved. Without `onChange` it is so too. */
  readOnly?: boolean | undefined;
  loading?: boolean | undefined;
  /** New events are on their way, and the old ones stay meanwhile. */
  busy?: boolean | undefined;
  /** Said when there are no rows. */
  empty?: string | undefined;
}

type Part = 'all' | 'start' | 'end';
/** Shorter ones could not be hit. */
const LEAST = 30;
const usual = { from: '08:00', to: '18:00' };
const usualViews = ['day', 'week'] as const;
const weekdayOf = (day: string) => new Date(`${day}T00:00Z`).getUTCDay() as Weekday;

/** Who does what at which hour: one row for each person or room. Events are pulled, stretched, or moved with the keyboard. */
export function Scheduler({ label, rows, events, view, views = usualViews, onViewChange, date, onDateChange, onPeriod, onChange, onCopy, onAdd, work = usual, specialDays = [], legend, step = 15, readOnly = false, loading = false, busy = false, empty }: SchedulerProps): ReactNode {
  const words = useWords();
  const reader = useReader();
  const id = useId();
  const { weekStart = 0, now, timeZone, hour12 } = useDateSettings();
  const [present, setPresent] = useState(() => new Date().toISOString());
  useEffect(() => {
    if (now) return undefined;
    const timer = setInterval(() => setPresent(new Date().toISOString()), 60_000);
    return () => clearInterval(timer);
  }, [now]);
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = fromMoment(now ?? present, zone);
  const { from, to } = periodOf(view, date, weekStart);
  const tell = useEffectEvent((period: SchedulerPeriod) => onPeriod?.(period));
  useEffect(() => tell({ from, to }), [from, to]);

  const box = useRef<HTMLElement>(null);
  const [wish, setWish] = useState<Wish | null>(null);
  const takings = useMemo(() => takingsOf(events, { from, to }, zone), [events, from, to, zone]);
  const mayMove = (event: SchedulerEvent) => !readOnly && onChange !== undefined && !event.fixed;
  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  const say = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));
  const clock = (minutes: number) => formatClock(timeOf(((minutes % FULL_DAY) + FULL_DAY) % FULL_DAY), reader, hour12);
  const span = (one: Taking) => `${clock(one.from)} – ${clock(one.to)}`;

  /* The button of the event that was moved with keys keeps the focus, also in another row. */
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!focus.current) return;
    const button = box.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(focus.current)}"] > button`);
    focus.current = null;
    if (button !== document.activeElement && !button?.parentElement?.querySelector('[role=dialog]')) button?.focus();
  });
  const change = (was: Taking, next: Taking, isCopy = false) => {
    if (isSame(was, next)) return;
    (isCopy ? onCopy : onChange)?.({ event: was.event, day: was.day, ...momentsOf(next, zone), row: next.row });
    const row = rows.find(one => one.id === next.row);
    const day = addDays(next.day, Math.floor(next.from / FULL_DAY));
    announce((isCopy ? words.copied : '') + words.moved.replace('#', was.event.title).replace('$', `${view !== 'day' || day !== was.day ? `${formatLongDate(day, reader)} ` : ''}${span(next)}`).replace('%', row?.text ?? ''));
  };
  const moveBy = (one: Taking, by: -1 | 1, part: Part = 'all') => {
    const next = view !== 'day' ? { ...one, day: addDays(one.day, by) } : shifted(one, by * step, part, step);
    const start = addDays(next.day, Math.floor(next.from / FULL_DAY));
    focus.current = `${one.event.id} ${start}`;
    change(one, next);
  };
  const toRow = (one: Taking, row: string | undefined) => {
    if (row === undefined || row === one.row) return;
    focus.current = one.key;
    change(one, { ...one, row });
  };

  const days = Array.from({ length: daysBetween(from, to) + 1 }, (_, at) => addDays(from, at));
  /* Minutes from the start of the period: some hours of a day, or all days of a month. */
  const hours = view === 'month' ? { from: 0, to: days.length * FULL_DAY } : hoursOf(wish ? [...takings, wish] : takings, date, rows.map(row => row.work ?? work));
  const special = (day: string, row?: string) => specialDays.filter(one => one.date === day && one.row === row);
  const isOff = (day: string, row: SchedulerRow) => (row.work ?? work).days?.includes(weekdayOf(day)) === false || [...special(day), ...special(day, row.id)].some(one => !one.open);

  const seen = useEffectEvent(() => ({ takings, view, minutes: hours.to - hours.from, step, mayCopy: onCopy !== undefined, mayMove: (one: Taking) => mayMove(one.event) }));
  const ended = useEffectEvent((was: Taking, next: Wish | null) => {
    setWish(null);
    if (next) change(was, next, next.isCopy);
    else announce(words.undone.replace('#', was.event.title));
  });
  const isShown = !loading && rows.length > 0;
  const canMove = !readOnly && onChange !== undefined;
  /* Pulling comes after the page is there. Keys and buttons do the same meanwhile. */
  useEffect(() => {
    if (!isShown || !canMove) return undefined;
    let stop: (() => void) | undefined;
    let isGone = false;
    void import('./pullEvents').then(({ pullEvents }) => {
      if (!isGone && box.current) stop = pullEvents(box.current, { now: () => seen(), onWish: setWish, onEnd: (was, next) => ended(was, next) });
    });
    return () => {
      isGone = true;
      stop?.();
    };
  }, [isShown, canMove]);

  /* On a phone the day opens at the first event, or at the present hour, and a month at the present day. */
  const first = view === 'month' ? Math.max(0, daysBetween(from, today.date <= to ? today.date : from)) * FULL_DAY : takings.reduce((least, one) => Math.min(least, one.from), date === today.date ? minutesOf(today.time) : hours.to);
  const scroll = useEffectEvent(() => {
    const element = box.current;
    const track = element?.querySelector<HTMLElement>('.lz-plan-track');
    if (!element || !track) return;
    const at = Math.max(0, ((first - hours.from) / (hours.to - hours.from)) * track.offsetWidth - 16);
    element.scrollLeft = isRtl(element) ? -at : at;
  });
  useLayoutEffect(() => {
    if (isShown) scroll();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- another view or day opens at its own first event
  }, [isShown, view, date]);

  if (loading) return <Skeleton shape="list" />;
  if (!rows.length) return <EmptyState kind="noData" title={empty ?? words.noRows} />;

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, one: Taking) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || !mayMove(one.event) || (event.target as HTMLElement).closest('[popover]')) return;
    const sideways = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const down = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!sideways && !down) return;
    event.preventDefault();
    if (down) toRow(one, rows[rows.findIndex(row => row.id === one.row) + down]?.id);
    else if (!event.shiftKey || view === 'day') moveBy(one, sideways as -1 | 1, event.shiftKey ? 'end' : 'all');
  };
  const item = (one: Taking, style?: CSSProperties) => {
    const { event } = one;
    const isFree = mayMove(event);
    return (
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the keys come from the button inside
      <li key={one.key} data-event={one.key} className={classes(wish?.key === one.key && !wish.isCopy && 'lz-plan-taken')} style={style} onKeyDown={key => onKeyDown(key, one)}>
        <PopoverButton variant="quiet" className={classes('lz-plan-event', event.tone && event.tone !== 'neutral' && `lz-plan-${event.tone}`)} label={view === 'month' ? `\u2068${event.title}\u2069 ${say(one.day, { day: 'numeric', month: 'long' })} ${clock(one.from)}` : `${clock(one.from)} \u2068${event.title}\u2069`} heading={event.title} aria-keyshortcuts={isFree ? 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown' : undefined}>
          <Suspense fallback={<Spinner />}>
            <EventDetails
              one={one}
              rows={rows}
              isDay={view === 'day'}
              span={span(one)}
              onMove={isFree ? (by, end) => moveBy(one, by, end) : undefined}
              onRow={row => toRow(one, row)}
              onCopy={onCopy && !readOnly ? (day, row) => change(one, { ...one, day, row }, true) : undefined}
            />
          </Suspense>
        </PopoverButton>
        {isFree && view === 'day' ? <><span data-end="start" /><span data-end="end" /></> : null}
      </li>
    );
  };
  const place = (one: Pick<Taking, 'day' | 'from' | 'to'>, lane: number) => {
    const before = daysBetween(one.day, from) * FULL_DAY;
    const whole = hours.to - hours.from;
    const [a, b] = [Math.max(hours.from, one.from - before), Math.min(hours.to, one.to - before)];
    return { '--lz-min': `${(100 * (a - hours.from)) / whole}%`, '--lz-width': `${(100 * Math.max(LEAST, b - a)) / whole}%`, '--lz-row': lane };
  };
  /** In a month an event takes the whole of its days. */
  const drawn = <T extends Taking>(one: T): T => (view === 'month' ? { ...one, from: Math.floor(one.from / FULL_DAY) * FULL_DAY, to: Math.max(1, Math.ceil(one.to / FULL_DAY)) * FULL_DAY } : one);
  /** What is special about a day, in its place. */
  const mark = (day: string, row?: SchedulerRow) => {
    const text = special(day, row?.id).map(one => one.text).join(' · ');
    const isClosed = view === 'month' && row && isOff(day, row);
    return text || isClosed ? <p key={day} className={classes('lz-plan-said', isClosed && 'lz-plan-off')} style={place({ day, from: 0, to: FULL_DAY }, 0)}>{text}</p> : null;
  };
  const part = (minutes: string, end?: string) => Math.max(0, Math.min(100, (100 * ((minutesOf(minutes) || (minutes === '00:00' && minutes === end ? FULL_DAY : 0)) - hours.from)) / (hours.to - hours.from)));
  const ghost = (one: Wish) => <span aria-hidden="true">{one.isCopy ? '+ ' : ''}{view === 'day' ? <bdi className="lz-num">{span(one)}</bdi> : one.event.title}</span>;
  const title = view === 'day' ? `${say(date, { weekday: 'long' })} ${formatLongDate(date, reader)}` : view === 'month' ? say(from, { month: 'long', year: 'numeric' }) : `${say(from, { day: 'numeric', month: 'long' })} – ${say(to, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  const go = (by: -1 | 1) => onDateChange(view === 'month' ? addMonths(date, by) : addDays(date, view === 'day' ? by : 7 * by));
  const steps = Array.from({ length: (hours.to - hours.from) / 60 }, (_, at) => hours.from + at * 60);
  return (
    <section className="lz-plan" aria-label={label} aria-busy={busy || undefined}>
      <div className="lz-plan-head">
        <IconButton icon="back" label={words.earlier} onClick={() => go(-1)} />
        <Button size="sm" onClick={() => onDateChange(today.date)}>{words.today}</Button>
        <IconButton icon="next" label={words.later} onClick={() => go(1)} />
        <h2 id={id} aria-live="polite">{title}</h2>
        {view === 'day' ? mark(date) : null}
        {busy ? <Spinner /> : null}
        <SegmentedControl label={words.view} value={view} onChange={onViewChange} items={views.map(value => ({ value, text: words[value] }))} />
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions -- its details load before one is opened, and a part that scrolls must be reached without a mouse */}
      <section ref={box} className={classes('lz-plan-box', wish !== null && 'lz-plan-busy')} aria-labelledby={id} tabIndex={0} onFocus={load} onPointerEnter={load}>
        <table className={`lz-plan-${view}`} style={{ '--lz-columns': view === 'day' ? steps.length : days.length }}>
          <thead>
            <tr>
              <th scope="col"><span className="lz-sr">{words.row}</span></th>
              {view === 'day' ? (
                <th scope="col">
                  <span className="lz-sr">{words.time}</span>
                  <div className="lz-plan-hours" aria-hidden="true">{steps.map(at => <bdi key={at} className="lz-num">{clock(at)}</bdi>)}</div>
                </th>
              ) : days.map(day => (
                <th key={day} scope="col" data-day={day} aria-current={day === today.date ? 'date' : undefined}>
                  <button type="button" className="lz-plan-date" onClick={() => { onDateChange(day); onViewChange('day'); }}>{`${say(day, { weekday: view === 'month' ? 'short' : 'long' })} `}<bdi className="lz-num">{formatNumber(Number(day.slice(8)), reader)}</bdi></button>
                  {mark(day)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const own = takings.filter(one => one.row === row.id);
              const { lanes, laneOf } = lanesOf(own.map(drawn), from, LEAST);
              const { from: opens, to: closes } = row.work ?? work;
              const isRest = view === 'day' && isOff(date, row);
              return (
                <tr key={row.id} data-row={row.id}>
                  <th scope="row">
                    <div>
                      <span><bdi>{row.text}</bdi>{row.detail ? <span className="lz-muted">{row.detail}</span> : null}{row.work ? <span className="lz-sr">{`${words.works} ${clock(minutesOf(opens))} – ${clock(minutesOf(closes))}`}</span> : null}</span>
                      {view === 'day' ? mark(date, row) : null}
                      {onAdd && !readOnly ? <IconButton icon="plus" size="sm" label={words.add.replace('#', row.text)} onClick={() => onAdd({ row: row.id, day: date })} /> : null}
                    </div>
                  </th>
                  {view !== 'week' ? (
                    <td colSpan={view === 'month' ? days.length : undefined} className="lz-plan-ground" style={{ '--lz-height': lanes, '--lz-min': `${isRest ? 100 : view === 'month' ? 0 : part(opens)}%`, '--lz-value': `${isRest || view === 'month' ? 100 : part(closes, closes)}%` }}>
                      {view === 'month' ? days.map(day => mark(day, row)) : null}
                      <ol className="lz-plan-track">
                        {own.map(one => item(one, place(drawn(one), laneOf.get(one.key)!)))}
                        {wish?.row === row.id ? <li className="lz-plan-wish" aria-hidden="true" style={place(drawn(wish), wish.row === takings.find(one => one.key === wish.key)?.row ? laneOf.get(wish.key) ?? 0 : 0)}>{ghost(wish)}</li> : null}
                        {view === 'day' && date === today.date && minutesOf(today.time) >= hours.from && minutesOf(today.time) < hours.to ? <li className="lz-plan-now" aria-hidden="true" style={{ '--lz-min': `${part(today.time)}%` }} /> : null}
                      </ol>
                    </td>
                  ) : days.map(day => {
                    const list = own.filter(one => day >= one.day && daysBetween(one.day, day) * FULL_DAY < Math.max(one.to, 1));
                    return (
                      <td key={day} className={classes(isOff(day, row) && 'lz-plan-off')}>
                        {mark(day, row)}
                        <ol>
                          {list.map(one => item(one))}
                          {wish?.row === row.id && wish.day === day ? <li className="lz-plan-wish" aria-hidden="true">{ghost(wish)}</li> : null}
                        </ol>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {legend ? <ul className="lz-plan-head">{legend.map(one => <li key={one.tone}><Badge tone={one.tone}>{one.text}</Badge></li>)}</ul> : null}
      <output className="lz-muted">{formatCount(new Set(takings.map(one => one.key)).size, eventCount, reader)}</output>
    </section>
  );
}
