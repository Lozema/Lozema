import { fromMoment, toMoment } from '@lozema/core';
import type { CalendarChange, CalendarEvent } from '@lozema/react/event-calendar';
import type { ServiceResponse } from '@serenity-is/corelib';
import type { Priority, State, Tone } from '../client.ts';

/** CalendarItem of the server. `Start` and `End` are a day, or a day and an hour by the clocks of the reader. */
export interface CalendarItem {
  TaskId: number;
  Title: string;
  Start?: string;
  End?: string;
  /** A day of a series that has no task yet. */
  Planned?: string;
  Repeats: boolean;
  Kind: string;
  State: State;
  StatusName?: string;
  StatusTone?: Tone;
  Priority: Priority;
  IsOverdue: boolean;
  ProjectId?: number;
  ProjectName?: string;
  AssigneeId?: number;
  AssigneeName?: string;
  Version: number;
  MayEdit: boolean;
}
export interface DaysOff { FirstDay: 0 | 1 | 2 | 3 | 4 | 5 | 6; WorkDays: number[]; Holidays: { First: string; Last: string; Name: string }[] }
export interface CalendarAnswer extends ServiceResponse { Items: CalendarItem[]; IsCut: boolean; Today: string; DaysOff: DaysOff }
export interface Dates { Start: string | null; End: string | null }

const DAY = 10;
const hour = (at: string | undefined) => (at && at.length > DAY ? at.slice(DAY) : '');
const isMixed = ({ Start, End }: CalendarItem) => Boolean(Start && End && !hour(Start) !== !hour(End));

/** A planned day has the number of its latest task, so its own day tells it apart. */
export const idOf = (item: CalendarItem): string => (item.Planned ? `${item.TaskId}@${item.Planned.slice(0, DAY)}` : String(item.TaskId));

type Words = Record<'Overdue' | 'Planned' | 'Repeats', string>;
/** A task as the calendar draws it. One with an hour at one end only stands on whole days, and keeps the hour. */
export function eventOf(item: CalendarItem, zone: string, words: Words): CalendarEvent {
  const moment = (at: string) => (hour(at) ? toMoment(at.slice(0, DAY), at.slice(DAY + 1), zone) ?? toMoment(at.slice(0, DAY), '12:00', zone)! : at);
  const at = (place: string | undefined) => (place === undefined ? undefined : isMixed(item) ? place.slice(0, DAY) : moment(place));
  const isDone = item.State === 'done' || item.State === 'cancelled';
  return {
    id: idOf(item), title: item.Title, start: (at(item.Start) ?? at(item.End))!, end: item.Start ? at(item.End) : undefined, fixed: !item.MayEdit || Boolean(item.Planned),
    tone: item.IsOverdue ? 'danger' : isDone ? 'success' : item.State === 'blocked' ? 'warning' : item.StatusTone ?? 'neutral',
    sign: item.IsOverdue ? { icon: 'alert', text: words.Overdue } : item.Planned ? { icon: 'refresh', text: words.Planned } : isDone ? { icon: 'check', text: item.StatusName ?? '' } : item.Repeats ? { icon: 'refresh', text: words.Repeats } : undefined,
  };
}

const HALF_HOUR = 1_800_000;
/** The new place by the clocks of the reader. The calendar gives half an hour or a whole one to what has no end; a task that had only one date keeps one. */
export function placeOf({ event, start, end }: CalendarChange, zone: string): { start: string; end?: string } {
  const local = (at: string) => { if (at.length === DAY) return at; const { date, time } = fromMoment(at, zone); return `${date}T${time}`; };
  const isGiven = event.end === undefined && end !== undefined && start.length > DAY && Date.parse(end) - Date.parse(start) === HALF_HOUR * (event.start.length > DAY ? 1 : 2);
  return end === undefined || isGiven ? { start: local(start) } : { start: local(start), end: local(end) };
}

/** What to store when somebody gave the event another place. A task that had only a day on which it is due gets a start when it is stretched. */
export function datesAt({ Start, End, ...item }: CalendarItem, { start, end }: { start: string; end?: string }): Dates {
  if (Start && End) {
    /* The hour of the one end that has one stays. */
    const isBoth = start.length === DAY && isMixed({ Start, End, ...item });
    return { Start: isBoth ? start + hour(Start) : start, End: isBoth ? (end ?? start) + hour(End) : end ?? start };
  }
  if (Start) return { Start: start, End: end ?? null };
  return end === undefined ? { Start: null, End: start } : { Start: start, End: end };
}

/** The name of a holiday, empty for a day off of every week, `null` for a working day. */
export const dayOffOf = ({ WorkDays, Holidays }: DaysOff) => (day: string): string | null =>
  Holidays.find(one => one.First.slice(0, DAY) <= day && one.Last.slice(0, DAY) >= day)?.Name ?? (WorkDays.includes(new Date(`${day}T00:00Z`).getUTCDay()) ? null : '');
