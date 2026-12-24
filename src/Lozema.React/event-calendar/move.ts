import { addDays, daysBetween, fromMoment, minutesOf, timeOf, toMoment } from '@lozema/core';
import type { CalendarEvent } from './events';

/** Where an event lies, by the clocks of the page: a day, `2026-12-22`, or a day and an hour, `2026-12-22T10:30`. */
export interface EventPlace {
  start: string;
  /** Missing when the event had no end and nobody gave it one. */
  end?: string | undefined;
}
const FULL_DAY = 1440;
const HALF_HOUR = 30;
/** The hours of an event move in steps of a quarter of an hour. */
export const QUARTER = 15;

const isDay = (at: string) => at.length === 10;
const local = (at: string, zone: string) => {
  if (isDay(at)) return at;
  const { date, time } = fromMoment(at, zone);
  return `${date}T${time}`;
};
const minutesFrom = (from: string, to: string) => daysBetween(from.slice(0, 10), to.slice(0, 10)) * FULL_DAY + minutesOf(to.slice(11)) - minutesOf(from.slice(11));
/** Days stay days: only whole ones are added to them. */
const later = (at: string, minutes: number): string => {
  if (isDay(at)) return addDays(at, Math.round(minutes / FULL_DAY));
  const total = minutesOf(at.slice(11)) + minutes;
  const days = Math.floor(total / FULL_DAY);
  return `${addDays(at.slice(0, 10), days)}T${timeOf(total - days * FULL_DAY)}`;
};

export const placeOf = (event: CalendarEvent, zone: string): EventPlace => ({ start: local(event.start, zone), end: event.end === undefined ? undefined : local(event.end, zone) });
/** The clocks count, not the time that passes: ten o'clock stays ten o'clock when the clocks change in between. */
export const movedBy = ({ start, end }: EventPlace, minutes: number): EventPlace => ({ start: later(start, minutes), end: end === undefined ? undefined : later(end, minutes) });
/** Moves the end alone, and never before the start. */
export const stretchedBy = ({ start, end }: EventPlace, minutes: number): EventPlace => {
  if (isDay(start)) {
    const last = later(end ?? start, minutes);
    return { start, end: last < start ? start : last };
  }
  const last = later(end ?? later(start, HALF_HOUR), minutes);
  return { start, end: minutesFrom(start, last) < QUARTER ? later(start, QUARTER) : last };
};
/** The event at another place. An hour that the clocks jump over is shown one hour later. */
export const eventAt = (event: CalendarEvent, { start, end }: EventPlace, zone: string): CalendarEvent => {
  const moment = (at: string) => (isDay(at) ? at : toMoment(at.slice(0, 10), at.slice(11), zone) ?? toMoment(later(at, 60).slice(0, 10), later(at, 60).slice(11), zone) ?? event.start);
  return { ...event, start: moment(start), end: end === undefined ? undefined : moment(end) };
};
