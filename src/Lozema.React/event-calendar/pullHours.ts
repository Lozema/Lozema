import { daysBetween } from '@lozema/core';
import { FULL_DAY, momentsOf } from '../planning/hours';
import { pullIn, type Pulled } from '../planning/pull';
import type { CalendarEvent } from './events';
import { isWhole, movedBy, toHours, toWhole, type CalendarPlace, type Part } from './moves';

export interface PullHours {
  now: () => { find: (id: string | undefined) => CalendarEvent | undefined; zone: string; step: number; mayAdd: boolean };
  /** Where it would be if it were let go. Without an event a new one is made. */
  onWish: (event: CalendarEvent | null, place: CalendarPlace) => void;
  /** Without a place it went back. */
  onEnd: (event: CalendarEvent | null, place: CalendarPlace | null) => void;
}
interface Taken {
  event: CalendarEvent | null;
  part: Part;
  day: string;
  /** Minutes after midnight where the hand began. */
  at: number;
  /** Pixels of one minute. None in a month, where only days are told apart. */
  minute: number;
}

/** Lets the events of a week or a day be pulled, stretched and made, and those of a month be pulled and stretched by days. The head of a day takes them as events of the whole day. It loads after the page is there. Returns what ends it. */
export function pullHours(box: HTMLElement, { now, onWish, onEnd }: PullHours): () => void {
  let last: CalendarPlace | null = null;
  const columns = () => [...box.querySelectorAll<HTMLElement>('[data-day]')];
  const minuteAt = (column: HTMLElement, y: number) => {
    const { top, height } = column.querySelector('ol')!.getBoundingClientRect();
    return ((y - top) / height) * FULL_DAY;
  };
  const placeOf = ({ event, part, day, at, minute }: Taken, { dy, x, y }: Pulled): CalendarPlace => {
    const { step, zone } = now();
    if (!event) {
      const [from, to] = [at, at + dy / minute].toSorted((a, b) => a - b) as [number, number];
      return momentsOf({ day, from: Math.max(0, Math.floor(from / step) * step), to: Math.min(FULL_DAY, Math.ceil(to / step) * step) }, zone);
    }
    const column = columns().find(one => {
      const { left, right, top, bottom } = one.getBoundingClientRect();
      return x >= left && x < right && (minute || (y >= top && y < bottom));
    });
    const to = column?.dataset['day'] ?? day;
    const days = daysBetween(day, to);
    /* In a month. Outside of the days it stays where it was last. */
    if (!minute) return (!column && last) || movedBy(event, { days, part }, zone, step);
    const minutes = Math.round(dy / minute / step) * step;
    if (part !== 'all') return movedBy(event, { minutes, part }, zone, step);
    const isInHead = column !== undefined && y < column.querySelector('header')!.getBoundingClientRect().bottom;
    if (isWhole(event)) return isInHead || !column ? movedBy(event, { days }, zone, step) : toHours(to, Math.round(minuteAt(column, y) / step) * step, zone);
    return isInHead ? toWhole(event, zone, days) : movedBy(event, { days, minutes }, zone, step);
  };
  const stop = pullIn<Taken>(box, {
    take: target => {
      const column = target.closest<HTMLElement>('[data-day]');
      if (!column || target.closest('[popover]')) return null;
      const element = target.closest<HTMLElement>('[data-event]');
      const event = now().find(element?.dataset['event']);
      if (element ? !event : !now().mayAdd || target.tagName !== 'OL') return null;
      return { event: event ?? null, part: (target.closest<HTMLElement>('[data-end]')?.dataset['end'] ?? 'all') as Part, day: column.dataset['day']!, at: 0, minute: (column.querySelector('ol')?.getBoundingClientRect().height ?? 0) / FULL_DAY };
    },
    onPull: (taken, by) => {
      /* What is held says only how far it went, so the start is where the hand is now, less that. */
      if (!last && !taken.event) taken.at = minuteAt(columns().find(one => one.dataset['day'] === taken.day)!, by.y) - by.dy / taken.minute;
      const next = placeOf(taken, by);
      if (last && last.start === next.start && last.end === next.end) return;
      last = next;
      onWish(taken.event, next);
    },
    onEnd: (taken, isDropped) => {
      onEnd(taken.event, isDropped ? last : null);
      last = null;
    },
  });
  /* A press on a free place makes an event of an hour there. */
  const press = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const column = target.closest<HTMLElement>('[data-day]');
    if (!column || target.tagName !== 'OL' || !now().mayAdd) return;
    onEnd(null, toHours(column.dataset['day']!, Math.floor(minuteAt(column, event.clientY) / 30) * 30, now().zone));
  };
  box.addEventListener('click', press);
  return () => {
    stop();
    box.removeEventListener('click', press);
  };
}
