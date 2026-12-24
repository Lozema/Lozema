import { arrowStep, isRtl } from '@lozema/core';
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { announce, useDateSettings } from '../index';
import type { CalendarEvent } from './events';
import { eventAt, movedBy, placeOf, QUARTER, stretchedBy, type EventPlace } from './move';
import { useWords } from './words';

export interface CalendarEditOptions {
  events: readonly CalendarEvent[];
  /** Whether the person may give this one another place. */
  mayMove: (event: CalendarEvent) => boolean;
  /** Stores the new place. Until `events` has it, the calendar shows the old one: change `events` at once and take it back when the server refuses. */
  onMove: (event: CalendarEvent, place: EventPlace) => void;
  /** Somebody asked for a new one on a day, `2026-12-22`, or at an hour, `2026-12-22T10:30`. */
  onCreate?: ((at: string) => void) | undefined;
}
interface Draft {
  event: CalendarEvent;
  place: EventPlace;
  isStretch: boolean;
}
const DAY = 1440;
/* A press that hardly moves is a click. */
const SLACK = 4;
/* Near the upper and lower edge the hours scroll along. */
const EDGE = 32;

const zoneOfDevice = () => new Intl.DateTimeFormat().resolvedOptions().timeZone;
const same = (a: EventPlace, b: EventPlace) => a.start === b.start && a.end === b.end;
const dayAt = (x: number, y: number) => document.elementsFromPoint(x, y).map(element => element.closest<HTMLElement>('[data-day]')).find(Boolean) ?? null;
const minuteAt = (hours: Element, y: number) => {
  const { top, height } = hours.getBoundingClientRect();
  return ((y - top) / height) * DAY;
};
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/**
 * Lets people move, stretch and add events on a calendar: `<EventCalendar edit={useCalendarEdit(…)} />`. With the mouse by dragging, and
 * with the keyboard on an event: Alt and an arrow moves it, Shift as well changes its end, Enter keeps it there and Escape takes it back.
 */
export function useCalendarEdit({ events, mayMove, onMove, onCreate }: CalendarEditOptions) {
  const words = useWords();
  const { timeZone } = useDateSettings();
  const zone = timeZone ?? zoneOfDevice();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isDragged, setDragged] = useState(false);
  const root = useRef<HTMLElement>(null);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  const eventOf = (target: EventTarget | null) => {
    const id = target instanceof Element ? target.closest<HTMLElement>('[data-event]')?.dataset['event'] : undefined;
    const event = id === undefined ? undefined : draft?.event.id === id ? draft.event : events.find(one => one.id === id);
    return event && mayMove(event) ? event : null;
  };
  const keep = (wish: Draft | null) => {
    setDraft(null);
    setDragged(false);
    if (wish && !same(wish.place, placeOf(wish.event, zone))) onMove(wish.event, wish.place);
  };

  const startDrag = (event: CalendarEvent, isStretch: boolean, down: { clientX: number; clientY: number }) => {
    const from = dayAt(down.clientX, down.clientY);
    if (!from) return;
    const first = placeOf(event, zone);
    const hours = first.start.length > 10 ? from.querySelector('.lz-hours-grid') : null;
    const grabbed = { day: from.dataset['day']!, minute: hours ? minuteAt(hours, down.clientY) : 0 };
    let wish: Draft | null = null;
    const move = (at: globalThis.PointerEvent) => {
      if (!wish && Math.hypot(at.clientX - down.clientX, at.clientY - down.clientY) < SLACK) return;
      at.preventDefault();
      const box = hours?.closest('.lz-hours');
      if (box) {
        const { top, bottom } = box.getBoundingClientRect();
        if (at.clientY > bottom - EDGE) box.scrollTop += EDGE / 2;
        else if (at.clientY < top + 2 * EDGE) box.scrollTop -= EDGE / 2;
      }
      const over = dayAt(at.clientX, at.clientY);
      const minutes = hours?.isConnected ? Math.round((minuteAt(hours, at.clientY) - grabbed.minute) / QUARTER) * QUARTER : 0;
      /* Outside of the days it stays where it was last. */
      if (over) wish = { event, isStretch, place: (isStretch ? stretchedBy : movedBy)(first, days(grabbed.day, over.dataset['day']!) * DAY + minutes) };
      else wish ??= { event, isStretch, place: first };
      setDragged(true);
      setDraft(now => (now && same(now.place, wish!.place) ? now : wish));
    };
    const end = (isKept: boolean) => {
      stop.current?.();
      if (!wish) return;
      /* The click that follows belongs to the drag and opens nothing. */
      const swallow = (click: Event) => { click.preventDefault(); click.stopPropagation(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, true));
      keep(isKept ? wish : null);
    };
    const up = () => end(true);
    const cancel = () => end(false);
    const key = (pressed: globalThis.KeyboardEvent) => { if (pressed.key === 'Escape') { pressed.preventDefault(); end(false); } };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key, true);
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key, true);
    };
  };

  /* While the keys move it, it may come to stand in another day: the focus goes along. */
  const isKeys = draft !== null && !isDragged;
  useLayoutEffect(() => {
    if (!isKeys) return;
    const parts = root.current?.querySelectorAll<HTMLElement>(`[data-event="${CSS.escape(draft.event.id)}"] > .lz-event`);
    const part = parts?.[draft.isStretch ? parts.length - 1 : 0];
    if (part && document.activeElement !== part) part.focus();
  });

  const onPointerDown = (pressed: PointerEvent<HTMLElement>) => {
    if (draft && !isDragged) keep(null);
    /* A finger scrolls the page. On a phone the place changes with the form of the event. */
    if (pressed.button !== 0 || pressed.pointerType === 'touch' || !(pressed.target instanceof Element) || !pressed.target.closest('.lz-event, [data-stretch]')) return;
    const event = eventOf(pressed.target);
    if (event) startDrag(event, Boolean(pressed.target.closest('[data-stretch]')), pressed);
  };
  const onKeyDown = (pressed: KeyboardEvent<HTMLElement>) => {
    if (!(pressed.target instanceof Element) || !pressed.target.matches('.lz-event')) return;
    if (draft && (pressed.key === 'Enter' || pressed.key === 'Escape')) {
      pressed.preventDefault();
      pressed.stopPropagation();
      announce(pressed.key === 'Enter' ? words.kept : words.back);
      return keep(pressed.key === 'Enter' ? draft : null);
    }
    const sideways = arrowStep(pressed.key, isRtl(pressed.currentTarget) ? 'rtl' : 'ltr');
    const down = pressed.key === 'ArrowDown' ? 1 : pressed.key === 'ArrowUp' ? -1 : 0;
    if (!pressed.altKey || (!sideways && !down)) return;
    const event = eventOf(pressed.target);
    if (!event) return;
    pressed.preventDefault();
    const place = draft?.place ?? placeOf(event, zone);
    const isAmongHours = place.start.length > 10 && Boolean(pressed.target.closest('.lz-hours'));
    const minutes = sideways * DAY + down * (isAmongHours ? QUARTER : 7 * DAY);
    setDragged(false);
    setDraft({ event, isStretch: pressed.shiftKey, place: (pressed.shiftKey ? stretchedBy : movedBy)(place, minutes) });
  };
  /* Whoever goes on to something else has not said yes. */
  const onFocus = (event: FocusEvent<HTMLElement>) => { if (isKeys && !(event.target.closest<HTMLElement>('[data-event]')?.dataset['event'] === draft.event.id)) keep(null); };
  const onBlur = (event: FocusEvent<HTMLElement>) => { if (isKeys && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) keep(null); };
  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (!onCreate || !(event.target instanceof Element) || !event.target.matches('.lz-hours-grid')) return;
    const minute = Math.floor(minuteAt(event.target, event.clientY) / 30) * 30;
    onCreate(`${event.target.closest<HTMLElement>('[data-day]')!.dataset['day']!}T${String(Math.floor(minute / 60)).padStart(2, '0')}:${minute % 60 ? '30' : '00'}`);
  };

  return {
    root,
    /** What is being moved, at the place where it would come to lie. */
    draft: draft && { ...draft, event: eventAt(draft.event, draft.place, zone), isDragged },
    mayMove, onCreate,
    handlers: { onPointerDown, onKeyDown, onFocus, onBlur, onClick },
  };
}
export type CalendarEdit = ReturnType<typeof useCalendarEdit>;
