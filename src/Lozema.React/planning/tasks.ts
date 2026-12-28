import { addDays, addMonths, daysBetween, weekStart as startOfWeek, type Weekday } from '@lozema/core';
import { isBroken, readLink, type FullLink, type GanttLink } from './links';

export interface GanttTask {
  id: string;
  text: string;
  /** Days, both included: `2026-12-22`. A task with others below it takes its dates from them. */
  start: string;
  end: string;
  /** From 0 to 100. */
  progress?: number | undefined;
  /** The task that this one belongs to. */
  parent?: string | undefined;
  /** What this task waits for. A plain `id`: that task ends before this one starts. `{ id, kind, days }` for another kind of link, or for days between the two. */
  after?: readonly (string | GanttLink)[] | undefined;
  /** A day to reach, drawn as a mark. Its `end` is its day. */
  milestone?: boolean | undefined;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | undefined;
  href?: string | undefined;
  /** Days on which nobody works on this task, in place of `daysOff` of the chart: weekdays from 0 for Sunday, or single days such as `2026-12-25`. */
  daysOff?: readonly (number | string)[] | undefined;
  /** It cannot be moved. */
  fixed?: boolean | undefined;
}
export interface GanttChange {
  id: string;
  start: string;
  end: string;
}
export type GanttScale = 'days' | 'weeks' | 'months';
/** How wide one day is, in pixels. */
export const DAY_WIDTH: Record<GanttScale, number> = { days: 36, weeks: 14, months: 5 };

export interface Line {
  task: GanttTask;
  level: number;
  hasMore: boolean;
  start: string;
  end: string;
  progress: number;
  waits: Wait[];
}
/** A link to a task that there is, with its name and whether the dates keep it. */
export interface Wait extends FullLink {
  text: string;
  isBroken: boolean;
}

type Sum = { start: string; end: string; progress: number };
const waitsOf = (task: GanttTask, sums: ReadonlyMap<string, Sum>, known: ReadonlyMap<string, GanttTask>): Wait[] => (task.after ?? []).map(readLink).flatMap(link => {
  const [first, sum] = [known.get(link.id), sums.get(link.id)];
  return first && sum ? [{ ...link, text: first.text, isBroken: isBroken(link, { ...sum, isMark: first.milestone }, { ...sums.get(task.id)!, isMark: task.milestone }) }] : [];
});

/** Whether nobody works on this day. */
export const isOff = (day: string, daysOff: readonly (number | string)[]): boolean => daysOff.includes(day) || daysOff.includes(new Date(`${day}T00:00Z`).getUTCDay());

/** The tasks in the order of a tree, each with the dates and the progress that it shows. What stands under a closed one is left out. */
export const linesOf = (tasks: readonly GanttTask[], closed: ReadonlySet<string>): Line[] => {
  const known = new Map(tasks.map(task => [task.id, task]));
  const below = new Map<string | undefined, GanttTask[]>();
  for (const task of tasks) {
    const parent = task.parent !== undefined && known.has(task.parent) && task.parent !== task.id ? task.parent : undefined;
    below.set(parent, [...(below.get(parent) ?? []), task]);
  }
  const sums = new Map<string, Sum>();
  const sum = (task: GanttTask): Sum => {
    const own = { start: task.milestone ? task.end : task.start, end: task.end < task.start && !task.milestone ? task.start : task.end, progress: Math.max(0, Math.min(100, task.progress ?? 0)) };
    const parts = (below.get(task.id) ?? []).map(sum);
    if (parts.length) {
      own.start = parts.reduce((least, one) => (one.start < least ? one.start : least), parts[0]!.start);
      own.end = parts.reduce((most, one) => (one.end > most ? one.end : most), parts[0]!.end);
      /* A long task counts for more than a short one. */
      const lengths = parts.map(one => daysBetween(one.start, one.end) + 1);
      own.progress = Math.round(parts.reduce((all, one, at) => all + one.progress * lengths[at]!, 0) / lengths.reduce((a, b) => a + b, 0));
    }
    sums.set(task.id, own);
    return own;
  };
  for (const task of below.get(undefined) ?? []) sum(task);
  const lines: Line[] = [];
  const put = (list: readonly GanttTask[], level: number) => {
    for (const task of list) {
      const hasMore = below.has(task.id);
      const own = sums.get(task.id)!;
      lines.push({ task, level, hasMore, ...own, waits: waitsOf(task, sums, known) });
      if (hasMore && !closed.has(task.id)) put(below.get(task.id)!, level + 1);
    }
  };
  put(below.get(undefined) ?? [], 1);
  return lines;
};

export const shiftedDays = ({ start, end }: { start: string; end: string }, days: number, part: 'all' | 'start' | 'end'): { start: string; end: string } => {
  if (part === 'all') return { start: addDays(start, days), end: addDays(end, days) };
  if (part === 'start') return { start: [addDays(start, days), end].toSorted()[0]!, end };
  return { start, end: [addDays(end, days), start].toSorted()[1]! };
};

/** From the start of a week or month before the first task to some room after the last. */
export const rangeOf = (lines: readonly Line[], scale: GanttScale, weekStart: Weekday): { from: string; to: string } => {
  const first = lines.reduce((least, one) => (one.start < least ? one.start : least), lines[0]!.start);
  const last = lines.reduce((most, one) => (one.end > most ? one.end : most), lines[0]!.end);
  const room = Math.ceil(80 / DAY_WIDTH[scale]);
  const from = addDays(first, -Math.min(room, 7));
  return { from: scale === 'months' ? `${from.slice(0, 7)}-01` : startOfWeek(from, weekStart), to: addDays(last, room) };
};

export interface Column {
  day: string;
  days: number;
}
/** The parts of one line of the head. The first and the last one may be cut. */
export const columnsOf = ({ from, to }: { from: string; to: string }, step: 'day' | 'week' | 'month' | 'year', weekStart: Weekday): Column[] => {
  const columns: Column[] = [];
  for (let day = from; day <= to;) {
    const next = step === 'day' ? addDays(day, 1) : step === 'week' ? addDays(startOfWeek(day, weekStart), 7) : step === 'month' ? addMonths(`${day.slice(0, 7)}-01`, 1) : `${Number(day.slice(0, 4)) + 1}-01-01`;
    const end = next > to ? addDays(to, 1) : next;
    columns.push({ day, days: daysBetween(day, end) });
    day = end;
  }
  return columns;
};
export const STEPS = { days: ['month', 'day'], weeks: ['month', 'week'], months: ['year', 'month'] } as const;
