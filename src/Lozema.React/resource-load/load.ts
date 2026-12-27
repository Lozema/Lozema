import { addDays } from '@lozema/core';
import { isOff, linesOf, type GanttTask } from '../planning/tasks';

export interface LoadPerson {
  id: string;
  text: string;
  /** Such as the job, below the name. */
  note?: string | undefined;
  /** Hours of one working day. Without it 8. */
  hours?: number | undefined;
  /** Days on which this person does not work, in place of `daysOff` of the whole plan: weekdays from 0 for Sunday, or single days such as `2026-12-25`. */
  daysOff?: readonly (number | string)[] | undefined;
}
/** Who works on a task. */
export interface LoadWork {
  /** The `id` of the task. */
  task: string;
  /** The `id` of the person. */
  person: string;
  /** Hours on each of its days. Without it the whole working day of the person. */
  hours?: number | undefined;
}
export interface LoadPlan {
  people: readonly LoadPerson[];
  tasks: readonly GanttTask[];
  work: readonly LoadWork[];
  daysOff?: readonly (number | string)[] | undefined;
}
/** The work of a person on one task. */
export interface TaskLoad {
  id: string;
  text: string;
  start: string;
  end: string;
  /** Hours by day. A day off is not there. */
  hours: ReadonlyMap<string, number>;
}
export interface PersonLoad {
  person: LoadPerson;
  /** Whether the person works on this day at all. */
  isOff: (day: string) => boolean;
  /** Hours of a day on which the person works. */
  time: number;
  /** All hours of work, by day. */
  hours: ReadonlyMap<string, number>;
  tasks: readonly TaskLoad[];
  /** The days with more work than time, in order. */
  over: readonly string[];
}
const USUAL = 8;
/* A tenth of an hour is not exact in a sum. */
const NEAR = 1e-6;

/** How much work each person has on each day. A day off, of the person or of the task, has none. */
export const loadOf = ({ people, tasks, work, daysOff = [] }: LoadPlan): PersonLoad[] => {
  const lines = new Map(linesOf(tasks, new Set()).map(line => [line.task.id, line]));
  return people.map(person => {
    const time = Math.max(0, person.hours ?? USUAL);
    const isAway = (day: string) => isOff(day, person.daysOff ?? daysOff);
    const hours = new Map<string, number>();
    const own = work.flatMap((one): TaskLoad[] => {
      const line = one.person === person.id ? lines.get(one.task) : undefined;
      if (!line) return [];
      const each = Math.max(0, one.hours ?? time);
      const byDay = new Map<string, number>();
      for (let day = line.start; day <= line.end; day = addDays(day, 1)) {
        if (isAway(day) || isOff(day, line.task.daysOff ?? daysOff)) continue;
        byDay.set(day, each);
        hours.set(day, (hours.get(day) ?? 0) + each);
      }
      return [{ id: line.task.id, text: line.task.text, start: line.start, end: line.end, hours: byDay }];
    });
    return { person, isOff: isAway, time, hours, tasks: own, over: [...hours].filter(([, sum]) => sum > time + NEAR).map(([day]) => day).toSorted() };
  });
};

/** The hours of work and of time from a day on, and on how many of the days there is too much work. */
export const sumOf = (load: PersonLoad, from: string, days: number): { hours: number; time: number; over: number } => {
  const all = Array.from({ length: days }, (_, at) => addDays(from, at));
  return {
    hours: all.reduce((sum, day) => sum + (load.hours.get(day) ?? 0), 0),
    time: all.reduce((sum, day) => sum + (load.isOff(day) ? 0 : load.time), 0),
    over: all.filter(day => load.over.includes(day)).length,
  };
};
