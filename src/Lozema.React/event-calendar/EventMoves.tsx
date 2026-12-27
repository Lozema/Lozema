/** @jsxImportSource react */
import { arrowStep, formatClock, formatLongDate, isRtl, timeOf, type Language } from '@lozema/core';
import { useEffect, useEffectEvent, useLayoutEffect, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { announce, Button, useDateSettings, useReader } from '../index';
import { FULL_DAY } from '../planning/hours';
import type { CalendarEvent, CalendarView, DayPart, Placed } from './events';
import { isWhole, movedBy, spanOf, toHours, toWhole, type CalendarPlace } from './moves';
import type { Moving } from './moving';
import { pullHours } from './pullHours';

const words = {
  ar: { change: 'تغيير الموعد', sooner: 'أبكر', after: 'أبعد', shorter: 'أقصر', longer: 'أطول', dayEarlier: 'يوم أبكر', dayLater: 'يوم أبعد', whole: 'طوال اليوم', hours: 'بساعات', undone: 'عاد «#» إلى موعده', fresh: 'موعد جديد' },
  en: { change: 'Change the time', sooner: 'Earlier', after: 'Later', shorter: 'Shorter', longer: 'Longer', dayEarlier: 'One day earlier', dayLater: 'One day later', whole: 'All day', hours: 'With hours', undone: '“#” is back at its time', fresh: 'New event' },
} satisfies Record<Language, Record<string, string>>;

const isFree = (event: CalendarEvent, { onChange }: Moving) => onChange !== undefined && !event.fixed;

/** Gives the page the new time and says it. */
const useMove = ({ zone, onChange, movedRef }: Moving) => {
  const reader = useReader();
  const { hour12 } = useDateSettings();
  const clock = (minutes: number) => formatClock(timeOf(minutes % FULL_DAY), reader, hour12);
  const move = (event: CalendarEvent, place: CalendarPlace, isPulled = false) => {
    if (place.start === event.start && place.end === event.end) return;
    if (!isPulled) movedRef.current = event.id;
    onChange?.({ event, ...place });
    const span = isWhole(place) ? null : spanOf(place, zone);
    announce(`${event.title}: ${span ? `${formatLongDate(span.day, reader)} ${clock(span.from)} – ${clock(span.to)}` : `${formatLongDate(place.start, reader)} ${words[reader.language].whole}`}`);
  };
  return { move, clock };
};

/** Everything that pulling does, as buttons. */
export function EventMoves({ event, moving }: { event: CalendarEvent; moving: Moving }): ReactNode {
  const { zone, step } = moving;
  const { move } = useMove(moving);
  const say = words[useReader().language];
  const button = (text: string, place: () => CalendarPlace) => <Button size="sm" onClick={() => move(event, place())}>{text}</Button>;
  return (
    <fieldset className="lz-page-actions">
      <legend className="lz-sr">{say.change}</legend>
      {button(say.dayEarlier, () => movedBy(event, { days: -1 }, zone, step))}
      {button(say.dayLater, () => movedBy(event, { days: 1 }, zone, step))}
      {isWhole(event) ? button(say.hours, () => toHours(event.start, 9 * 60, zone)) : (
        <>
          {button(say.sooner, () => movedBy(event, { minutes: -step }, zone, step))}
          {button(say.after, () => movedBy(event, { minutes: step }, zone, step))}
          {button(say.shorter, () => movedBy(event, { minutes: -step, part: 'end' }, zone, step))}
          {button(say.longer, () => movedBy(event, { minutes: step, part: 'end' }, zone, step))}
          {button(say.whole, () => toWhole(event, zone))}
        </>
      )}
    </fieldset>
  );
}

interface MoverProps {
  box: RefObject<HTMLElement | null>;
  moving: Moving;
  events: readonly CalendarEvent[];
  view: CalendarView;
  /** How the calendar places events. Given, because it has them already. */
  partsOf: (events: readonly CalendarEvent[]) => ReadonlyMap<string, readonly DayPart[]>;
  placed: (parts: readonly DayPart[]) => Placed[];
}
/** Beside the calendar: pulling, the keys, and a frame where an event would go. */
export function Mover({ box, moving, events, view, partsOf, placed }: MoverProps): ReactNode {
  const { zone, step, onAdd, movedRef } = moving;
  const { move, clock } = useMove(moving);
  const say = words[useReader().language];
  const [wish, setWish] = useState<CalendarEvent | null>(null);
  useLayoutEffect(() => {
    if (!movedRef.current) return;
    const button = box.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(movedRef.current)}"] > button`);
    movedRef.current = null;
    if (button !== document.activeElement && !button?.parentElement?.querySelector('[role=dialog]')) button?.focus();
  });
  const find = (id: string | undefined) => events.find(event => event.id === id && isFree(event, moving));
  const now = useEffectEvent(() => ({ find, zone, step, mayAdd: onAdd !== undefined }));
  const mark = (id: string, isTaken: boolean) => {
    for (const one of box.current!.querySelectorAll(`[data-event="${CSS.escape(id)}"]`)) one.toggleAttribute('data-taken', isTaken);
  };
  const ended = useEffectEvent((event: CalendarEvent | null, place: CalendarPlace | null) => {
    setWish(null);
    if (event) mark(event.id, false);
    if (event && place) move(event, place, true);
    else if (event) announce(say.undone.replace('#', event.title));
    else if (place) onAdd?.(place);
  });
  const wished = useEffectEvent((event: CalendarEvent | null, place: CalendarPlace) => {
    if (event) mark(event.id, true);
    setWish({ id: '', title: say.fresh, ...event, end: undefined, ...place });
  });
  const pressed = useEffectEvent((key: globalThis.KeyboardEvent) => {
    const target = key.target as HTMLElement;
    const event = find(target.closest<HTMLElement>('[data-event]')?.dataset['event']);
    if (!event || !key.altKey || key.ctrlKey || key.metaKey || target.closest('[popover]')) return;
    const days = arrowStep(key.key, isRtl(target) ? 'rtl' : 'ltr');
    const down = key.key === 'ArrowDown' ? 1 : key.key === 'ArrowUp' ? -1 : 0;
    if (!days && !down) return;
    key.preventDefault();
    move(event, movedBy(event, { days, minutes: down * step, part: down && key.shiftKey ? 'end' : 'all' }, zone, step));
  });
  const hasHours = view === 'week' || view === 'day';
  useEffect(() => {
    const hours = hasHours ? box.current?.querySelector<HTMLElement>('.lz-hours') : null;
    if (!hours) return undefined;
    const keys = (event: globalThis.KeyboardEvent) => pressed(event);
    hours.addEventListener('keydown', keys);
    const stop = pullHours(hours, { now: () => now(), onWish: (event, place) => wished(event, place), onEnd: (event, place) => ended(event, place) });
    return () => {
      stop();
      hours.removeEventListener('keydown', keys);
    };
  }, [box, hasHours]);

  if (!wish || !hasHours) return null;
  return [...partsOf([wish])].flatMap(([day, [part]]) => {
    const column = part && box.current?.querySelector(`[data-day="${day}"]`);
    if (!column) return [];
    const [hours] = placed([part]);
    return createPortal(
      hours ? <li className="lz-event-wish" aria-hidden="true" style={{ '--lz-min': `${hours.from / 14.4}%`, '--lz-height': `${(hours.to - hours.from) / 14.4}%`, '--lz-width': '100%', '--lz-value': 0 }}><bdi className="lz-num">{`${clock(hours.from)} – ${clock(hours.to)}`}</bdi></li> : <p className="lz-event-wish" aria-hidden="true">{wish.title}</p>,
      column.querySelector(hours ? 'ol' : 'header')!, day,
    );
  });
}
