/** @jsxImportSource react */
import { addDays, arrowStep, formatClock, formatCount, formatLongDate, formatNumber, fromMoment, isRtl, minutesOf, monthWeeks, timeOf } from '@lozema/core';
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Button, EmptyState, IconButton, PopoverButton, SegmentedControl, Spinner, useDateSettings, useReader } from '../index';
import { partsOf, periodOf, placed, step, type CalendarEvent, type CalendarView, type DayPart, type Period } from './events';
import type { CalendarEdit } from './useCalendarEdit';
import { eventCount, useWords } from './words';

export interface EventCalendarProps {
  /** What the calendar shows: "Deliveries". */
  label: string;
  /** Those of the period that is shown. Others do no harm. */
  events: readonly CalendarEvent[];
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  /** Any day of the period. */
  date: string;
  onDateChange: (date: string) => void;
  /** Runs at the start and when other days are shown, to load their events. */
  onPeriod?: ((period: Period) => void) | undefined;
  /** The events are on their way. */
  busy?: boolean | undefined;
  /** Lets people move, stretch and add events, see `useCalendarEdit`. */
  edit?: CalendarEdit | undefined;
  /** Days on which nobody works. The name of a holiday, or empty for one of every week; `null` for a working day. */
  dayOff?: ((day: string) => string | null) | undefined;
  /** More about an event, such as buttons, shown when it is opened. */
  more?: ((event: CalendarEvent, close: () => void) => ReactNode) | undefined;
}
type Tools = Pick<EventCalendarProps, 'edit' | 'dayOff' | 'more'>;

const SHOWN = 3;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const VIEWS = ['month', 'week', 'day', 'agenda'] as const;

const useSay = () => {
  const reader = useReader();
  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  return (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`));
};
const useClock = () => {
  const reader = useReader();
  const { hour12 } = useDateSettings();
  return (minutes: number) => formatClock(timeOf(minutes % 1440), reader, hour12);
};

/** Both ends in words, or the one day with its hours. */
const usePlaceText = () => {
  const words = useWords();
  const reader = useReader();
  const clock = useClock();
  return ({ first, last }: DayPart) => {
    const one = ({ date, time }: DayPart['first']) => `${formatLongDate(date, reader)}${time ? ` ${clock(minutesOf(time))}` : ''}`;
    if (first.date !== last.date) return `${words.since} ${one(first)} ${words.until} ${one(last)}`;
    return `${one(first)}${last.time && last.time !== first.time ? ` – ${clock(minutesOf(last.time))}` : ''}`;
  };
};

/** Among the hours the place already tells the time, so the title comes first there. */
function EventItem({ part, tools: { edit, more }, titleFirst = false, style }: { part: DayPart; tools: Tools; titleFirst?: boolean; style?: CSSProperties }) {
  const words = useWords();
  const reader = useReader();
  const clock = useClock();
  const { event, day, from, first, last } = part;
  const at = (time: string) => clock(minutesOf(time));
  const isOneDay = first.date === last.date;
  /* A day on which it only goes on shows no time: it did not start there. */
  const time = from === undefined || first.date !== day || !first.time ? '' : at(first.time);
  const hours = !first.time || !last.time ? words.allDay : first.time === last.time ? at(first.time) : `${at(first.time)} – ${at(last.time)}`;
  const title = `\u2068${event.title}\u2069`;
  const label = !time ? event.title : titleFirst ? `${title} ${time}` : `${time} ${title}`;
  /* A title in the other language is cut at its own end. */
  const face = titleFirst || !time ? <span className="lz-event-text" dir="auto">{label}</span> : <><span>{time}</span>{' '}<span className="lz-event-text" dir="auto">{event.title}</span></>;
  const isMoved = edit?.draft?.event.id === event.id;
  const mayMove = Boolean(edit?.mayMove(event));
  const classes = `lz-event${event.tone && event.tone !== 'neutral' ? ` lz-event-${event.tone}` : ''}${event.isPlanned ? ' lz-event-planned' : ''}${isMoved ? ' lz-event-moved' : ''}`;
  return (
    <li data-event={event.id} style={style}>
      <PopoverButton variant="quiet" className={classes} icon={event.sign?.icon} label={label} face={face} aria-label={event.sign ? `${label}, ${event.sign.text}` : undefined} aria-keyshortcuts={mayMove ? 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown' : undefined} heading={event.title}>
        {close => (
        <div className="lz-event-more">
          {isOneDay ? <p>{formatLongDate(day, reader)}</p> : [first, last].map(({ date, time: hour }, index) => <p key={date}>{`${index ? words.until : words.since} ${formatLongDate(date, reader)}`}{hour ? <>{' '}<bdi className="lz-num">{at(hour)}</bdi></> : null}</p>)}
          {isOneDay ? <p><bdi className="lz-num">{hours}</bdi></p> : null}
          {event.detail ? <p><bdi>{event.detail}</bdi></p> : null}
          {event.sign ? <p>{event.sign.text}</p> : null}
          {event.href ? <p><a href={event.href}>{words.open}</a></p> : null}
          {more?.(event, close)}
          {mayMove ? <p className="lz-event-keys">{words.moves}</p> : null}
        </div>
        )}
      </PopoverButton>
      {mayMove && day === last.date ? <span className="lz-event-end" data-stretch="" /> : null}
    </li>
  );
}

interface ViewProps {
  id: string;
  date: string;
  today: string;
  /** The present time in minutes after midnight. */
  minute: number;
  parts: ReadonlyMap<string, readonly DayPart[]>;
  onDay: (day: string) => void;
  tools: Tools;
}

/** What stands beside the number of a day: the name of a holiday, and a button to add something on it. */
function DayTools({ day, tools: { edit, dayOff }, isStop = true }: { day: string; tools: Tools; isStop?: boolean }) {
  const words = useWords();
  const reader = useReader();
  const holiday = dayOff?.(day);
  return (
    <>
      {holiday === null || holiday === undefined ? null : <span className={holiday ? 'lz-day-name' : 'lz-sr'}>{holiday || words.dayOff}</span>}
      {edit?.onCreate ? <IconButton icon="plus" className="lz-day-add" size="sm" tabIndex={isStop ? 0 : -1} label={words.add.replace('#', formatLongDate(day, reader))} onClick={() => edit.onCreate?.(day)} /> : null}
    </>
  );
}
const offClass = ({ dayOff }: Tools, day: string) => (typeof dayOff?.(day) === 'string' ? 'lz-day-off' : undefined);

function Month({ id, date, today, parts, onDay, onDate, tools }: ViewProps & { onDate: (date: string) => void }) {
  const words = useWords();
  const reader = useReader();
  const say = useSay();
  const { weekStart = 0 } = useDateSettings();
  const table = useRef<HTMLTableElement>(null);
  /* The days are one stop of the Tab key, and arrows move between them. Tab then goes to the events of that day. */
  const [active, setActive] = useState<string>(date);
  const entry = parts.has(active) ? active : date;
  const wantsFocus = useRef(false);
  useLayoutEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    table.current?.querySelector<HTMLElement>('.lz-month-day[tabindex="0"]')?.focus();
  });
  const keys = (event: KeyboardEvent<HTMLElement>, day: string) => {
    const sideways = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const by = sideways || (event.key === 'ArrowUp' ? -7 : event.key === 'ArrowDown' ? 7 : 0);
    if (!by) return;
    event.preventDefault();
    const next = addDays(day, by);
    wantsFocus.current = true;
    setActive(next);
    if (!parts.has(next)) onDate(next);
  };
  const weeks = monthWeeks(date, weekStart);
  const names = Array.from({ length: 7 }, (_, i) => addDays(periodOf('week', date, weekStart).from, i));
  return (
    <table ref={table} className="lz-month" aria-labelledby={id}>
      <thead>
        <tr>{names.map(day => <th key={day} scope="col" aria-label={say(day, { weekday: 'long' })}><span className="lz-from-tablet">{say(day, { weekday: 'long' })}</span><span className="lz-to-tablet">{say(day, { weekday: reader.language === 'ar' ? 'narrow' : 'short' })}</span></th>)}</tr>
      </thead>
      <tbody>
        {weeks.map(days => (
          <tr key={days.find(Boolean)}>
            {days.map((day, index) => {
              // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a day of another month: nothing to name
              if (day === null) return <td key={index} className="lz-month-out" />;
              const list = parts.get(day) ?? [];
              /* What is being moved stays in sight. */
              const moved = tools.edit?.draft?.event.id;
              const inOrder = moved === undefined ? list : list.toSorted((a, b) => Number(b.event.id === moved) - Number(a.event.id === moved));
              const shown = list.length > SHOWN ? inOrder.slice(0, SHOWN - 1) : list;
              return (
                <td key={index} data-day={day} className={offClass(tools, day)}>
                  <button type="button" className="lz-month-day" tabIndex={day === entry ? 0 : -1} aria-current={day === today ? 'date' : undefined} onFocus={() => setActive(day)} onKeyDown={event => keys(event, day)} onClick={() => onDay(day)}>
                    <span className="lz-sr">{`${say(day, { weekday: 'long' })} ${formatLongDate(day, reader)}, ${formatCount(list.length, eventCount, reader)}`}</span>
                    <bdi className="lz-num" aria-hidden="true">{formatNumber(Number(day.slice(8)), reader)}</bdi>
                    {list.length ? <span className="lz-month-count" aria-hidden="true"><bdi className="lz-num">{formatNumber(list.length, reader)}</bdi></span> : null}
                  </button>
                  <DayTools day={day} tools={tools} isStop={day === entry} />
                  {list.length ? (
                    <ul>
                      {shown.map(part => <EventItem key={part.event.id} part={part} tools={tools} />)}
                      {shown.length < list.length ? <li><Button variant="quiet" size="sm" onClick={() => onDay(day)}>{words.more.replace('#', formatNumber(list.length - shown.length, reader))}</Button></li> : null}
                    </ul>
                  ) : null}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The days side by side with their hours. One day is the same with one column. */
function Hours({ id, date, today, minute, parts, onDay, tools }: ViewProps) {
  const words = useWords();
  const reader = useReader();
  const say = useSay();
  const clock = useClock();
  const box = useRef<HTMLElement>(null);
  const days = [...parts.keys()];
  /* Opens at the first event, or at the start of a working day, not at midnight. */
  const first = Math.min(8 * 60, ...[...parts.values()].flat().flatMap(part => (part.first.date === part.day ? (part.from ?? []) : [])));
  const start = Math.floor(first / 60);
  const scroll = useEffectEvent((_days: string, hour: number) => {
    const row = box.current?.querySelector<HTMLElement>(`[data-hour="${hour}"]`);
    const head = box.current?.querySelector<HTMLElement>('.lz-hours-corner');
    if (box.current && row && head) box.current.scrollTop = row.offsetTop - head.offsetHeight;
    /* On a phone not every day fits: the chosen one comes beside the hours. */
    const [day, names] = [box.current?.querySelector(`[aria-labelledby="${id}-${date}"]`)?.getBoundingClientRect(), box.current?.querySelector('.lz-hours-names')?.getBoundingClientRect()];
    if (box.current && day && names) box.current.scrollLeft += isRtl(box.current) ? day.right - names.left : day.left - names.right;
  });
  const shown = `${days[0]} ${days.length}`;
  useLayoutEffect(() => {
    scroll(shown, start);
    if (document.fonts.status === 'loaded') return undefined;
    /* The letters of the page may still arrive and change the width of the hours. */
    let isGone = false;
    void document.fonts.ready.then(() => {
      if (!isGone) scroll(shown, start);
    });
    return () => {
      isGone = true;
    };
  }, [shown, start]);
  const hasWhole = [...parts.values()].flat().some(part => part.from === undefined);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a part that scrolls must be reached without a mouse
    <section ref={box} className={`lz-hours${days.length === 1 ? ' lz-hours-one' : ''}`} aria-labelledby={id} tabIndex={0}>
      <div>
        <div className="lz-hours-names" aria-hidden="true">
          <div className="lz-hours-corner">{hasWhole ? <span className="lz-hours-whole">{words.allDay}</span> : null}</div>
          {HOURS.map(hour => <div key={hour} data-hour={hour}><bdi className="lz-num">{clock(hour * 60)}</bdi></div>)}
        </div>
        {days.map(day => {
          const list = parts.get(day) ?? [];
          const whole = list.filter(part => part.from === undefined);
          return (
            <section key={day} data-day={day} className={offClass(tools, day)} aria-labelledby={`${id}-${day}`}>
              <header>
                <button type="button" className="lz-month-day" id={`${id}-${day}`} aria-current={day === today ? 'date' : undefined} onClick={() => onDay(day)}>
                  {`${say(day, { weekday: 'long' })} `}<bdi className="lz-num">{formatNumber(Number(day.slice(8)), reader)}</bdi>
                  <span className="lz-sr">{` ${formatCount(list.length, eventCount, reader)}`}</span>
                </button>
                <DayTools day={day} tools={tools} />
                {whole.length ? <ul>{whole.map(part => <EventItem key={part.event.id} part={part} tools={tools} />)}</ul> : null}
              </header>
              <ol className={`lz-hours-grid${day === today ? ' lz-hours-today' : ''}`} style={day === today ? { '--lz-value': `${minute / 14.4}%` } : undefined}>
                {placed(list).map(part => (
                  <EventItem key={part.event.id} part={part} tools={tools} titleFirst style={{ '--lz-min': `${part.from / 14.4}%`, '--lz-height': `${(part.to - part.from) / 14.4}%`, '--lz-width': `${100 / part.lanes}%`, '--lz-value': `${(100 * part.lane) / part.lanes}%` }} />
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Agenda({ id, today, parts, onDay, tools }: ViewProps) {
  const words = useWords();
  const reader = useReader();
  const say = useSay();
  const days = [...parts].filter(([, list]) => list.length);
  if (!days.length) return <EmptyState kind="noData" level={3} title={words.none} text={words.noneText} />;
  return (
    <ol className="lz-agenda" aria-labelledby={id}>
      {days.map(([day, list]) => (
        <li key={day} data-day={day} className={offClass(tools, day)}>
          <div>
            <button type="button" className="lz-month-day" aria-current={day === today ? 'date' : undefined} onClick={() => onDay(day)}>{`${say(day, { weekday: 'long' })} ${formatLongDate(day, reader)}`}</button>
            <DayTools day={day} tools={tools} />
          </div>
          <ul>{list.map(part => <EventItem key={part.event.id} part={part} tools={tools} />)}</ul>
        </li>
      ))}
    </ol>
  );
}

/** Records by their date: a month, a week, a day or a list. Times are those of the zone of the page. */
export function EventCalendar({ label, events, view, onViewChange, date, onDateChange, onPeriod, busy = false, edit, dayOff, more }: EventCalendarProps): ReactNode {
  const words = useWords();
  const reader = useReader();
  const say = useSay();
  const id = useId();
  const { weekStart = 0, now, timeZone } = useDateSettings();
  const [clock, setClock] = useState(() => new Date().toISOString());
  useEffect(() => {
    if (now) return undefined;
    const timer = setInterval(() => setClock(new Date().toISOString()), 60_000);
    return () => clearInterval(timer);
  }, [now]);
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { date: today, time } = fromMoment(now ?? clock, zone);
  const period = periodOf(view, date, weekStart);
  const { from, to } = period;
  const tell = useEffectEvent((shown: Period) => onPeriod?.(shown));
  useEffect(() => tell({ from, to }), [from, to]);
  const draft = edit?.draft;
  const parts = partsOf(draft ? [...events.filter(one => one.id !== draft.event.id), draft.event] : events, period, zone);
  /* The keys may move an event out of the days that are shown: the calendar goes along. */
  const reached = draft && !draft.isDragged ? (draft.isStretch ? draft.place.end ?? draft.place.start : draft.place.start).slice(0, 10) : null;
  const follow = useEffectEvent((day: string) => onDateChange(day));
  useEffect(() => { if (reached && (reached < from || reached > to)) follow(reached); }, [reached, from, to]);
  const placeText = usePlaceText();
  const moved = draft && !draft.isDragged ? [...parts.values()].flat().find(part => part.event.id === draft.event.id) : undefined;
  const count = new Set([...parts.values()].flat().map(part => part.event.id)).size;
  const title = view === 'day' ? `${say(date, { weekday: 'long' })} ${formatLongDate(date, reader)}` : view === 'week' ? `${say(from, { day: 'numeric', month: 'long' })} – ${say(to, { day: 'numeric', month: 'long', year: 'numeric' })}` : say(date, { month: 'long', year: 'numeric' });
  const shared: ViewProps = {
    id: `${id}-title`, date, today, parts, tools: { edit, dayOff, more },
    minute: Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)),
    onDay: day => {
      onDateChange(day);
      if (view !== 'day') onViewChange('day');
    },
  };
  return (
    <section ref={edit?.root} className={`lz-events${draft?.isDragged ? ' lz-events-dragged' : ''}`} aria-label={label} aria-busy={busy || undefined} {...edit?.handlers}>
      <div className="lz-events-head">
        <IconButton icon="back" label={words.earlier} onClick={() => onDateChange(step(view, date, -1))} />
        <Button size="sm" onClick={() => onDateChange(today)}>{words.today}</Button>
        <IconButton icon="next" label={words.later} onClick={() => onDateChange(step(view, date, 1))} />
        <h2 id={`${id}-title`} aria-live="polite">{title}</h2>
        {busy ? <Spinner /> : null}
        <SegmentedControl label={words.view} value={view} onChange={onViewChange} items={VIEWS.map(value => ({ value, text: words[value] }))} />
      </div>
      {view === 'month' ? <Month {...shared} onDate={onDateChange} /> : view === 'agenda' ? <Agenda {...shared} /> : <Hours {...shared} />}
      <output className="lz-sr">{moved ? placeText(moved) : busy ? '' : formatCount(count, eventCount, reader)}</output>
    </section>
  );
}
