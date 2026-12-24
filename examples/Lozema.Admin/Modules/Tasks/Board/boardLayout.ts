import type { Division } from './boardState.ts';

/** How a person arranged the board, on the server under "board". */
export interface BoardLayout {
  compact: boolean;
  /** What a card shows. */
  facts: string[];
  /** Columns and lanes that are folded, and columns that are hidden, see `keyIn`. */
  folded: string[];
  hidden: string[];
  /** Finished tasks leave the board after so many days. Null keeps all. */
  days: number | null;
}
export const OWN_FACTS = ['number', 'project', 'priority', 'due', 'assignee', 'tags', 'subtasks', 'estimate'] as const;
export const DAYS = [7, 14, 30, 90] as const;
/** A layout holds 4000 letters at most. What was folded long ago opens again. */
const MOST_KEPT = 60;

/** The same number can be a status, a person and a project. */
export const keyIn = ({ by, lanes, project }: Division, kind: 'column' | 'lane', key: string): string => `${kind === 'lane' ? lanes : by === 'status' && project ? 'step' : by}:${key}`;

const words = (value: unknown): string[] => (Array.isArray(value) ? value.filter(one => typeof one === 'string') : []);
/** @param known The facts that other parts of the module count, such as comments. */
export function readLayout(content: string | undefined, known: readonly string[]): BoardLayout {
  const all = [...OWN_FACTS, ...known.filter(key => !(OWN_FACTS as readonly string[]).includes(key))];
  const usual: BoardLayout = { compact: false, facts: all, folded: [], hidden: [], days: 14 };
  try {
    const { compact, facts, folded, hidden, days } = JSON.parse(content ?? '') as Partial<Record<keyof BoardLayout, unknown>>;
    return {
      compact: compact === true, facts: Array.isArray(facts) ? all.filter(key => facts.includes(key)) : usual.facts,
      folded: words(folded), hidden: words(hidden), days: days === null || DAYS.some(one => one === days) ? days as number | null : usual.days,
    };
  } catch {
    return usual;
  }
}
export const writeLayout = ({ folded, hidden, ...rest }: BoardLayout): string => JSON.stringify({ ...rest, folded: folded.slice(-MOST_KEPT), hidden: hidden.slice(-MOST_KEPT) });
export const toggled = (list: readonly string[], key: string): string[] => (list.includes(key) ? list.filter(one => one !== key) : [...list, key]);
