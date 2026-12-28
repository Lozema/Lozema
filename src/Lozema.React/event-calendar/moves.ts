import { addDays, daysBetween, fromMoment, minutesOf } from '@lozema/core';
import { FULL_DAY, momentsOf, shifted, type Taking } from '../planning/hours';
import type { CalendarEvent } from './events';

/** When an event is: days for a whole day, moments for hours. */
export interface CalendarPlace {
  start: string;
  end?: string | undefined;
}
export type Part = 'all' | 'end';
type Span = Pick<Taking, 'day' | 'from' | 'to'>;

export const isWhole = (place: CalendarPlace): boolean => place.start.length === 10;
/** By the clocks of the zone, in minutes from the midnight before it starts. Without an end it takes half an hour, as it is drawn. */
export const spanOf = (place: CalendarPlace, zone: string): Span => {
  const start = fromMoment(place.start, zone);
  const from = minutesOf(start.time);
  const end = place.end === undefined ? null : fromMoment(place.end, zone);
  return { day: start.date, from, to: end ? Math.max(from, daysBetween(start.date, end.date) * FULL_DAY + minutesOf(end.time)) : from + 30 };
};

/** The same event later or earlier. An event of whole days moves by days only, and its end never comes before its start. */
export const movedBy = (event: CalendarEvent, { days = 0, minutes = 0, part = 'all' }: { days?: number; minutes?: number; part?: Part }, zone: string, step: number): CalendarPlace => {
  if (isWhole(event)) {
    const { start, end } = event;
    if (part === 'all') return { start: addDays(start, days), end: end && addDays(end, days) };
    const last = addDays(end ?? start, days);
    return { start, end: last > start ? last : start };
  }
  const span = spanOf(event, zone);
  return momentsOf(shifted({ ...span, day: addDays(span.day, days) } as Taking, minutes, part, step), zone);
};

/** An event of a whole day gets an hour on this day. */
export const toHours = (day: string, from: number, zone: string): CalendarPlace => {
  const start = Math.max(0, Math.min(FULL_DAY - 60, from));
  return momentsOf({ day, from: start, to: start + 60 }, zone);
};
/** An event with hours takes the whole of its days. One that ends at midnight does not take the next day. */
export const toWhole = (event: CalendarEvent, zone: string, days = 0): CalendarPlace => {
  const { day, to } = spanOf(event, zone);
  const start = addDays(day, days);
  const more = Math.max(0, Math.ceil(to / FULL_DAY) - 1);
  return { start, end: more ? addDays(start, more) : undefined };
};
