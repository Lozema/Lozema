import { createContext, type RefObject } from 'react';
import type { CalendarEvent } from './events';
import type { CalendarPlace } from './moves';

export interface CalendarChange extends CalendarPlace {
  event: CalendarEvent;
}
/** What the parts of the calendar need to move an event. Null where nothing moves. */
export interface Moving {
  zone: string;
  step: number;
  onChange: ((change: CalendarChange) => void) | undefined;
  onAdd: ((place: CalendarPlace) => void) | undefined;
  /** The event that was moved with keys or buttons. Its button keeps the focus, also in another day. */
  movedRef: RefObject<string | null>;
}
export const MovingContext = createContext<Moving | null>(null);
/* Everything that moves comes in a file of its own, and only where something moves. */
export const loadMoves = () => import('./EventMoves');
