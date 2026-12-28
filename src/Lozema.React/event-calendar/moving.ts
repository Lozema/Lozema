import { createContext, type ReactNode, type RefObject } from 'react';
import type { CalendarEvent } from './events';
import type { CalendarPlace } from './moves';

export interface CalendarChange extends CalendarPlace {
  event: CalendarEvent;
}
/** What the parts of the calendar need, above all to move an event. */
export interface Moving {
  zone: string;
  step: number;
  onChange: ((change: CalendarChange) => void) | undefined;
  onAdd: ((place: CalendarPlace) => void) | undefined;
  dayNote: ((day: string) => ReactNode) | undefined;
  more: ((event: CalendarEvent, close: () => void) => ReactNode) | undefined;
  /** The event that was moved with keys or buttons. Its button keeps the focus, also in another day. */
  movedRef: RefObject<string | null>;
}
export const MovingContext = createContext<Moving>(null!);
/* Everything that moves comes in a file of its own, and only where something moves. */
export const loadMoves = () => import('./EventMoves');
