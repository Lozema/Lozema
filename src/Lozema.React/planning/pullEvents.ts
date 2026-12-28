import { addDays, isRtl } from '@lozema/core';
import { FULL_DAY, isSame, shifted, type SchedulerView, type Taking } from './hours';
import { pullIn, type Pulled } from './pull';

export type Wish = Taking & { isCopy: boolean };
export interface PullEvents {
  /** What is shown at this moment. */
  now: () => { takings: readonly Taking[]; view: SchedulerView; minutes: number; step: number; mayCopy: boolean; mayMove: (one: Taking) => boolean };
  /** Where it would be if it were let go. */
  onWish: (wish: Wish) => void;
  /** Without a wish it went back to its place. */
  onEnd: (was: Taking, wish: Wish | null) => void;
}
interface Taken {
  taking: Taking;
  part: 'all' | 'start' | 'end';
  /** Pixels of one minute, and 1 or -1 for the direction in which time goes. */
  minute: number;
  sign: 1 | -1;
}

/** Lets the events of a scheduler be pulled to another time and row, stretched at their ends, and copied. It loads after the page is there. Returns what ends it. */
export function pullEvents(box: HTMLElement, { now, onWish, onEnd }: PullEvents): () => void {
  /* This file arrives a moment after the plan. The examples wait for this mark. */
  box.dataset['pulls'] = '';
  let last: Wish | null = null;
  const placeOf = ({ taking, part, minute, sign }: Taken, { dx, x, y }: Pulled): Taking => {
    const { view, step } = now();
    const row = part === 'all' ? [...box.querySelectorAll<HTMLElement>('tr[data-row]')].find(one => {
      const { top, bottom } = one.getBoundingClientRect();
      return y >= top && y < bottom;
    })?.dataset['row'] ?? taking.row : taking.row;
    if (view === 'day') return { ...shifted(taking, Math.round((sign * dx) / minute / step) * step, part, step), row };
    /* A bar of several days moves by as many days as the hand did, wherever it was taken. */
    if (view === 'month') return { ...taking, day: addDays(taking.day, Math.round((sign * dx) / minute / FULL_DAY)), row };
    const day = [...box.querySelectorAll<HTMLElement>('thead [data-day]')].find(one => {
      const { left, right } = one.getBoundingClientRect();
      return x >= left && x < right;
    })?.dataset['day'];
    return { ...taking, day: day ?? taking.day, row };
  };
  return pullIn<Taken>(box, {
    take: target => {
      const element = target.closest<HTMLElement>('[data-event]');
      const { takings, mayMove, minutes } = now();
      const taking = takings.find(one => one.key === element?.dataset['event']);
      if (!element || !taking || !mayMove(taking) || target.closest('[popover]')) return null;
      const track = element.parentElement!.getBoundingClientRect();
      return { taking, part: (target.closest<HTMLElement>('[data-end]')?.dataset['end'] ?? 'all') as Taken['part'], minute: track.width / minutes, sign: isRtl(element) ? -1 : 1 };
    },
    onPull: (taken, by) => {
      const next = { ...placeOf(taken, by), isCopy: by.isCopy && now().mayCopy && taken.part === 'all' };
      /* Most movements of the mouse change nothing, and a month has many events to draw. */
      if (last && isSame(last, next) && last.isCopy === next.isCopy) return;
      last = next;
      onWish(next);
    },
    onEnd: (taken, isDropped) => {
      onEnd(taken.taking, isDropped ? last : null);
      last = null;
    },
  });
}
