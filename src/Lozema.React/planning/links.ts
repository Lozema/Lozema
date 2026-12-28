import { addDays } from '@lozema/core';

/** Which ends of two tasks a link holds together, the one that comes first in front. */
export type GanttLinkKind = 'endToStart' | 'startToStart' | 'endToEnd' | 'startToEnd';
export interface GanttLink {
  /** The task that this one waits for. */
  id: string;
  /** Without it, this task starts after the other one ends. */
  kind?: GanttLinkKind | undefined;
  /** Days that must pass between the two ends. Less than 0 lets them overlap by so many. */
  days?: number | undefined;
}
/** A link with all of its parts. */
export interface FullLink {
  id: string;
  kind: GanttLinkKind;
  days: number;
}
export interface GanttLinksChange {
  id: string;
  /** All links of the task, the old ones and the new ones. */
  after: readonly GanttLink[];
}
export const LINK_KINDS: readonly GanttLinkKind[] = ['endToStart', 'startToStart', 'endToEnd', 'startToEnd'];
type End = 'start' | 'end';
/** The end of the first task, and that of the one which waits. */
export const endsOf = (kind: GanttLinkKind): readonly [End, End] => [kind.startsWith('end') ? 'end' : 'start', kind.endsWith('Start') ? 'start' : 'end'];
export const kindOf = (from: End, to: End): GanttLinkKind => LINK_KINDS.find(kind => endsOf(kind).join() === `${from},${to}`)!;
export const readLink = (given: string | GanttLink): FullLink => (typeof given === 'string' ? { id: given, kind: 'endToStart', days: 0 } : { id: given.id, kind: given.kind ?? 'endToStart', days: Math.round(given.days ?? 0) });

interface Dates {
  start: string;
  end: string;
  /** A milestone takes no day of its own. */
  isMark?: boolean | undefined;
}
/** The first day on which the end of the waiting task may be that the link holds. Days count with both ends, so what follows the end of a task starts on the next day. */
export const earliest = ({ kind, days }: FullLink, first: Dates, own: Pick<Dates, 'isMark'>): string => {
  const [from, to] = endsOf(kind);
  const shift = from === to || own.isMark || (to === 'end' && first.isMark) ? 0 : to === 'start' ? 1 : -1;
  return addDays(first[from], days + shift);
};
export const isBroken = (link: FullLink, first: Dates, own: Dates): boolean => own[endsOf(link.kind)[1]] < earliest(link, first, own);

interface Linked {
  id: string;
  parent?: string | undefined;
  after?: readonly (string | GanttLink)[] | undefined;
}
/** The tasks that this one cannot wait for: itself, those above and below it, and all that wait for it already. Any of them would close a circle. */
export const circleOf = (tasks: readonly Linked[], id: string): ReadonlySet<string> => {
  const known = new Map(tasks.map(task => [task.id, task]));
  /* A phase ends with its tasks, so who waits for the phase waits for them too, and a phase that waits holds back all of its tasks. */
  const found = new Set<string>();
  const add = (one: string) => {
    if (found.has(one)) return;
    found.add(one);
    for (const task of tasks) if (task.parent === one || (task.after ?? []).some(link => readLink(link).id === one)) add(task.id);
    const above = known.get(one)?.parent;
    if (above !== undefined) for (const task of tasks) if ((task.after ?? []).some(link => readLink(link).id === above)) add(task.id);
  };
  add(id);
  for (let above = known.get(id)?.parent; above !== undefined && !found.has(above); above = known.get(above)?.parent) found.add(above);
  return found;
};

/** A line with square corners between two ends, in pixels from the start of the time. `side` is 1 where the bar lies before the end, and -1 where it lies after it. */
export const pathOf = (first: { x: number; y: number; side: 1 | -1 }, own: { x: number; y: number; side: 1 | -1 }, row: number): string => {
  const gap = 8;
  const [out, into] = [first.x + first.side * gap, own.x + own.side * gap];
  const from = `M${first.x} ${first.y}H`;
  /* Two starts or two ends: one line beside both. */
  if (first.side === own.side) return `${from}${first.side > 0 ? Math.max(out, into) : Math.min(out, into)}V${own.y}H${own.x}`;
  if (first.side > 0 ? out <= into : out >= into) return `${from}${out}V${own.y}H${own.x}`;
  const between = first.y + (own.y >= first.y ? row / 2 : -row / 2);
  return `${from}${out}V${between}H${into}V${own.y}H${own.x}`;
};
