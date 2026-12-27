/* New dates for a plan, worked out and not yet made. `PlanDates` in Lozema.AspNetCore gives the same dates on the server.
   Both run tests/planning/cases.json, so a change here is a change there. */
import { addDays } from '@lozema/core';
import { earliest, endsOf, readLink, type FullLink } from './links';
import { isOff, type GanttTask } from './tasks';

export interface PlanTask extends Pick<GanttTask, 'id' | 'start' | 'end' | 'parent' | 'after' | 'milestone' | 'daysOff' | 'fixed' | 'progress'> {
  /** It must not start before this day. */
  notBefore?: string | undefined;
  /** It must end on this day at the latest. Nothing is moved for it: a plan that misses it says so. */
  notAfter?: string | undefined;
}
export interface PlanChange {
  id: string;
  start: string;
  end: string;
  /** The dates before. */
  was: { start: string; end: string };
  /** The task that pushes this one. `null` when its own first day does. */
  because: string | null;
}
export interface PlanProblem {
  id: string;
  /** `tooLate`: it ends after its last day. `cannotMove`: it is fixed or has begun, although it would have to start later. */
  kind: 'tooLate' | 'cannotMove';
  /** The last day that was missed, or the first day on which it could start. */
  day: string;
}
export interface DatePlan {
  /** Tasks that wait for each other, in the order of waiting. There are no new dates then. */
  circle: readonly string[];
  changes: readonly PlanChange[];
  problems: readonly PlanProblem[];
  /** The tasks that set the last day of the plan, from the first to the last. Who wants to finish sooner shortens one of these. */
  chain: readonly string[];
}

interface Dates {
  start: string;
  end: string;
}
interface Needed {
  /** The first day that the link or limit allows. */
  day: string;
  end: 'start' | 'end';
  because: string | null;
}
const FULL_WEEK = 7;
const MOST_DAYS = 3650;
const into = <T>(lists: Map<string, T[]>, key: string, one: T) => {
  const list = lists.get(key);
  if (list) list.push(one);
  else lists.set(key, [one]);
};

/** The new dates that a plan needs so that every link and every first day holds. Tasks only move to a later day and keep their number of working days. */
export const planDates = (tasks: readonly PlanTask[], { daysOff = [] }: { daysOff?: readonly (number | string)[] | undefined } = {}): DatePlan => {
  const known = new Map(tasks.map(task => [task.id, task]));
  const all = [...known.values()];
  const parentOf = (task: PlanTask) => (task.parent === undefined ? undefined : known.get(task.parent));
  const refused = (circle: readonly string[]): DatePlan => ({ circle, changes: [], problems: [], chain: [] });

  /* What stands above each task, the nearest first. */
  const above = new Map<string, PlanTask[]>();
  for (const task of all) {
    const list: PlanTask[] = [];
    for (let one = parentOf(task); one; one = parentOf(one)) {
      if (one === task) return refused([task.id, ...list.map(({ id }) => id)]);
      /* A circle further up is found from one of its own tasks. */
      if (list.includes(one)) break;
      list.push(one);
    }
    above.set(task.id, list);
  }
  const below = new Map<string, PlanTask[]>();
  for (const task of all) if (parentOf(task)) into(below, task.parent!, task);
  const isPhase = (id: string) => below.has(id);

  const given = new Map(all.map(({ id, start, end, milestone }): [string, Dates] => [id, milestone ? { start: end, end } : { start, end: end < start ? start : end }]));
  const linksIn = (task: PlanTask): FullLink[] => (task.after ?? []).map(readLink).filter(({ id }) => known.has(id)).map(link => ({ ...link, days: Math.max(-MOST_DAYS, Math.min(MOST_DAYS, link.days)) }));
  /* A phase that waits holds back all of its tasks. A link to its end holds only the one that ends last. */
  const lastIn = (phase: PlanTask): string => {
    let last = phase;
    for (const task of all) if (!isPhase(task.id) && above.get(task.id)!.includes(phase) && (last === phase || given.get(task.id)!.end > given.get(last.id)!.end)) last = task;
    return last.id;
  };
  const bound = new Map(all.filter(task => isPhase(task.id) && linksIn(task).length).map(phase => [phase.id, lastIn(phase)]));
  const linksOf = (task: PlanTask): FullLink[] => [...linksIn(task), ...above.get(task.id)!.flatMap(phase => linksIn(phase).filter(link => endsOf(link.kind)[1] === 'start' || bound.get(phase.id) === task.id))];
  const links = new Map(all.map(task => [task.id, isPhase(task.id) ? [] : linksOf(task)]));

  /* Each task comes after all that it waits for, and a phase after its tasks. */
  const waits = new Map(all.map(({ id }) => [id, isPhase(id) ? below.get(id)!.map(one => one.id) : links.get(id)!.map(link => link.id)]));
  const followers = new Map<string, string[]>();
  for (const [id, list] of waits) for (const first of list) into(followers, first, id);
  const open = new Map([...waits].map(([id, list]) => [id, list.length]));
  const order = all.filter(({ id }) => !open.get(id)).map(({ id }) => id);
  for (const id of order) {
    for (const next of followers.get(id) ?? []) {
      open.set(next, open.get(next)! - 1);
      if (!open.get(next)) order.push(next);
    }
  }
  if (order.length < all.length) {
    const path: string[] = [];
    let at = all.find(({ id }) => open.get(id))!.id;
    while (!path.includes(at)) {
      path.push(at);
      at = waits.get(at)!.find(id => open.get(id))!;
    }
    return refused(path.slice(path.indexOf(at)));
  }

  const offOf = (task: PlanTask) => {
    const list = task.daysOff ?? daysOff;
    /* Somebody has to work on some day. */
    return new Set(list.filter(day => typeof day === 'number')).size < FULL_WEEK ? list : [];
  };
  const workingDay = (day: string, off: readonly (number | string)[], step: 1 | -1 = 1): string => {
    let at = day;
    while (isOff(at, off)) at = addDays(at, step);
    return at;
  };
  /* So many working days further on or back, the first one included. */
  const span = (from: string, length: number, off: readonly (number | string)[], step: 1 | -1): string => {
    let at = from;
    for (let left = length; left > 1; left--) at = workingDay(addDays(at, step), off, step);
    return at;
  };

  const dates = new Map<string, Dates>();
  const changes = new Map<string, PlanChange>();
  const problems = new Map<string, PlanProblem[]>();
  const report = (id: string, kind: PlanProblem['kind'], day: string) => into(problems, id, { id, kind, day });
  const needOf = (link: FullLink, task: PlanTask): Needed => ({ day: earliest(link, { ...dates.get(link.id)!, isMark: known.get(link.id)!.milestone }, { isMark: task.milestone }), end: endsOf(link.kind)[1], because: link.id });

  for (const id of order) {
    const task = known.get(id)!;
    if (isPhase(id)) {
      const parts = below.get(id)!.map(one => dates.get(one.id)!);
      dates.set(id, { start: parts.map(one => one.start).toSorted()[0]!, end: parts.map(one => one.end).toSorted().at(-1)! });
    } else {
      const old = given.get(id)!;
      dates.set(id, old);
      const off = offOf(task);
      let length = 0;
      for (let day = old.start; day <= old.end; day = addDays(day, 1)) if (!isOff(day, off)) length++;
      let start = old.start;
      let because: string | null = null;
      const limits = [task, ...above.get(id)!].flatMap(({ notBefore }): Needed[] => (notBefore === undefined ? [] : [{ day: notBefore, end: 'start', because: null }]));
      for (const need of [...links.get(id)!.map(link => needOf(link, task)), ...limits]) {
        /* What holds already stays, also on a day off. */
        if (old[need.end] >= need.day) continue;
        const first = workingDay(need.day, off);
        const from = need.end === 'start' ? first : span(first, length, off, -1);
        if (from > start) [start, because] = [from, need.because];
      }
      if (start > old.start && !(task.progress! >= 100)) {
        if (task.fixed || task.progress! > 0) report(id, 'cannotMove', start);
        else {
          const end = [span(start, length, off, 1), old.end].toSorted()[1]!;
          const next = task.milestone ? { start, end: start } : { start, end };
          dates.set(id, next);
          changes.set(id, { id, ...next, was: old, because });
        }
      }
    }
    if (task.notAfter !== undefined && dates.get(id)!.end > task.notAfter) report(id, 'tooLate', task.notAfter);
  }

  /* Back from the last task over the links that leave no day between. */
  const chain: string[] = [];
  let last: PlanTask | undefined;
  for (const task of all) if (!isPhase(task.id) && (!last || dates.get(task.id)!.end > dates.get(last.id)!.end)) last = task;
  while (last) {
    const task: PlanTask = last;
    chain.unshift(task.id);
    const tight = links.get(task.id)!.find(link => {
      const need = needOf(link, task);
      return workingDay(need.day, offOf(task)) >= dates.get(task.id)![need.end];
    });
    last = tight && known.get(tight.id)!;
    while (last && isPhase(last.id)) {
      const [phase, end] = [last, endsOf(tight!.kind)[0]];
      last = below.get(phase.id)!.find(one => dates.get(one.id)![end] === dates.get(phase.id)![end]);
    }
  }
  const inOrder = <T>(found: ReadonlyMap<string, T>): T[] => all.flatMap(({ id }) => (found.has(id) ? [found.get(id)!] : []));
  return { circle: [], changes: inOrder(changes), problems: inOrder(problems).flat(), chain };
};
