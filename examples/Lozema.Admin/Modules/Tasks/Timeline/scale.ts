import { addDays, addMonths, daysBetween, weekStart, type Weekday } from '@lozema/core';
import type { Link, Span } from './plan.ts';

export type Scale = 'days' | 'weeks' | 'months' | 'quarters';
/** How wide one day is, in pixels. */
export const DAY_WIDTH: Record<Scale, number> = { days: 36, weeks: 14, months: 4.5, quarters: 1.6 };
export const SCALES = Object.keys(DAY_WIDTH) as Scale[];

/** The days that the scale covers: the plan and today, with room on both sides, from the first day of a month. */
export function rangeOf(first: string | undefined, last: string | undefined, today: string, scale: Scale, room: number): Span {
  const from = first && first < today ? first : today;
  const to = last && last > today ? last : today;
  const around = Math.ceil(120 / DAY_WIDTH[scale]);
  const start = `${addDays(from, -around).slice(0, 7)}-01`;
  const least = addDays(start, Math.ceil(room / DAY_WIDTH[scale]));
  const end = addDays(to, around * 2);
  return { first: start, last: end > least ? end : least };
}

export interface Column { day: string; days: number }
const monthOf = (day: string) => Number(day.slice(5, 7));
/** The first day of the step that a day is in. */
const startOf = (day: string, step: 'day' | 'week' | 'month' | 'quarter' | 'year', first: Weekday) =>
  step === 'day' ? day : step === 'week' ? weekStart(day, first) : step === 'year' ? `${day.slice(0, 4)}-01-01` : step === 'month' ? `${day.slice(0, 7)}-01` : `${day.slice(0, 5)}${String(Math.floor((monthOf(day) - 1) / 3) * 3 + 1).padStart(2, '0')}-01`;
const next = (day: string, step: 'day' | 'week' | 'month' | 'quarter' | 'year') => (step === 'day' ? addDays(day, 1) : step === 'week' ? addDays(day, 7) : addMonths(day, step === 'month' ? 1 : step === 'quarter' ? 3 : 12));
/** The two lines of the head: a coarse one, and the steps in which people read this scale. */
export const TIERS = { days: ['month', 'day'], weeks: ['month', 'week'], months: ['year', 'month'], quarters: ['year', 'quarter'] } as const;

/** The columns of one line of the head that touch a part of the range. */
export function columnsOf({ first, last }: Span, step: (typeof TIERS)[Scale][number], weekFirst: Weekday): Column[] {
  const columns: Column[] = [];
  for (let day = startOf(first, step, weekFirst); day <= last; day = next(day, step)) columns.push({ day, days: daysBetween(day, next(day, step)) });
  return columns;
}

/** Days on which nobody works, as runs. `isOff` is asked for each day, so only for the days that are in sight. */
export function runsOff({ first, last }: Span, isOff: (day: string) => boolean): Span[] {
  const runs: Span[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) {
    if (!isOff(day)) continue;
    const run = runs.at(-1);
    if (run && addDays(run.last, 1) === day) run.last = day;
    else runs.push({ first: day, last: day });
  }
  return runs;
}

/** Where a span lies, in pixels from the beginning of the time, and never too small to be hit. */
export const placeOf = ({ first, last }: Span, range: Span, scale: Scale): { from: number; to: number } => {
  const width = DAY_WIDTH[scale];
  const from = daysBetween(range.first, first) * width;
  return { from, to: Math.max(from + 8, (daysBetween(range.first, last) + 1) * width) };
};

export interface End { from: number; to: number; y: number }
const GAP = 10;
/** A line with square corners from the end that counts of the first task to the one that counts of the second. */
export function pathOf(kind: Link['Kind'], before: End, after: End, half: number): string {
  const [leavesEnd, reachesStart] = [kind === 'fs' || kind === 'ff', kind === 'fs' || kind === 'ss'];
  const x1 = leavesEnd ? before.to : before.from;
  const x2 = reachesStart ? after.from : after.to;
  const out = x1 + (leavesEnd ? GAP : -GAP);
  const into = x2 + (reachesStart ? -GAP : GAP);
  const down = after.y >= before.y ? 1 : -1;
  /* When both leave to the same side one corner is enough. Otherwise it goes between the two lines first. */
  if (leavesEnd !== reachesStart) { const x = leavesEnd ? Math.max(out, into) : Math.min(out, into); return `M${x1} ${before.y}H${x}V${after.y}H${x2}`; }
  if (leavesEnd ? out <= into : out >= into) return `M${x1} ${before.y}H${out}V${after.y}H${x2}`;
  const between = before.y + down * half;
  return `M${x1} ${before.y}H${out}V${between}H${into}V${after.y}H${x2}`;
}
