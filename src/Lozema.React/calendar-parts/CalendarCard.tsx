/** @jsxImportSource react */
import { formatClock, formatCount, formatLongDate } from '@lozema/core';
import { useState, type ReactNode } from 'react';
import { Card, type CardProps } from '../content/content';
import { partsOf, type CalendarEvent, type DayPart } from '../event-calendar/events';
import { Spinner, useDateSettings, useReader } from '../index';
import { WorkCalendar } from '../work-calendar/work-calendar';
import { useNow } from './useNow';
import { eventCount, useWords } from './words';

export interface CalendarCardProps extends Pick<CardProps, 'title' | 'level' | 'href' | 'footer'> {
  /** Those of the month that is shown. Others do no harm. */
  events: readonly CalendarEvent[];
  /** The day whose events are listed. */
  day: string;
  /** The day that a person chose. */
  onDayChange: (day: string) => void;
  /** Runs at the start and when another month is shown, with its first and last day, to load its events. */
  onPeriod?: ((period: { from: string; to: string }) => void) | undefined;
  /** The events are on their way. The month stays. */
  busy?: boolean | undefined;
}

/** A month in a card: which days have events and how many, and the events of the chosen day below it. */
export function CalendarCard({ title, level, href, footer, events, day, onDayChange, onPeriod, busy = false }: CalendarCardProps): ReactNode {
  const words = useWords();
  const reader = useReader();
  const { hour12 } = useDateSettings();
  const { zone } = useNow();
  const [period, setPeriod] = useState({ from: day, to: day });
  /* The chosen day may be in another month than the one that is shown. */
  const parts = partsOf(events, { from: day < period.from ? day : period.from, to: day > period.to ? day : period.to }, zone);
  const list = parts.get(day) ?? [];
  const timeOf = ({ first, from }: DayPart) => (from === undefined ? words.allDay : first.date === day && first.time ? formatClock(first.time, reader, hour12) : words.goesOn);
  return (
    <Card title={title} level={level} href={href} footer={footer} actions={busy ? <Spinner /> : null}>
      <div className="lz-cal-card" aria-busy={busy || undefined}>
        <WorkCalendar
          value={day}
          onChange={onDayChange}
          marks={[...parts].filter(([, some]) => some.length).map(([from, some]) => ({ from, kind: 'events', text: formatCount(some.length, eventCount, reader) }))}
          onPeriod={shown => {
            setPeriod(shown);
            onPeriod?.(shown);
          }}
        />
        <section aria-label={formatLongDate(day, reader)}>
          {list.length ? (
            <ul>
              {list.map(part => (
                <li key={part.event.id} data-tone={part.event.tone}>
                  <span className="lz-muted lz-num">{timeOf(part)}</span>
                  <bdi>{part.event.href ? <a href={part.event.href}>{part.event.title}</a> : part.event.title}</bdi>
                </li>
              ))}
            </ul>
          ) : <p className="lz-muted">{busy ? '' : words.none}</p>}
        </section>
      </div>
    </Card>
  );
}
