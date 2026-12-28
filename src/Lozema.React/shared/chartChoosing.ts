import { createContext, type ReactNode } from 'react';

/** What a chart asks of the `ChartChoice` around it. A chart without one draws and does as before. */
export interface ChartChoosing {
  /** Chooses the value, or lets go of it. */
  press: (id: string) => void;
  /** What follows the name of a chosen value when it is read out. */
  said: (id: string) => string;
  /** The name of a value as a button that says whether it is chosen. */
  name: (id: string, name: string) => ReactNode;
  /** What lies over the values of a drawing: each has the room around its middle `x`, between the two sides `from` and `to`. */
  over: (ids: readonly string[], x: (at: number) => number, from: number, to: number, top: number, bottom: number) => ReactNode;
  /** The class of a value that steps back, because others are chosen. */
  look: (id: string) => string | undefined;
}
export const chartChoosing = createContext<ChartChoosing | null>(null);
