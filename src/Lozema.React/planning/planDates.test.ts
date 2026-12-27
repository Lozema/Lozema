import { describe, expect, test } from 'vitest';
import cases from '../../../tests/planning/cases.json';
import { isBroken, readLink } from './links';
import { planDates, type PlanTask } from './planDates';

const all = cases.cases as unknown as { name: string; daysOff?: (number | string)[]; tasks: PlanTask[]; plan: object }[];

describe('new dates for a plan, with the cases that the server reads too', () => {
  test.each(all)('$name', ({ tasks, daysOff, plan }) => {
    expect(planDates(tasks, { daysOff })).toEqual(plan);
  });
  test.each(all.filter(({ tasks }) => tasks.every(one => !one.fixed && !one.progress)))('nothing is left to move after a yes: $name', ({ tasks, daysOff }) => {
    const { changes, circle } = planDates(tasks, { daysOff });
    const moved = tasks.map(task => ({ ...task, ...changes.find(one => one.id === task.id) }));
    if (!circle.length) expect(planDates(moved, { daysOff }).changes).toEqual([]);
  });
  test('ten thousand tasks in one row take no time and no deep calls', () => {
    const tasks = Array.from({ length: 10_000 }, (_, at): PlanTask => ({ id: `${at}`, start: '2026-01-01', end: '2026-01-01', after: at ? [`${at - 1}`] : [] }));
    const { changes, chain } = planDates(tasks);
    expect([changes.length, changes.at(-1)!.start, chain.length]).toEqual([9999, '2053-05-18', 10_000]);
    expect(isBroken(readLink('0'), tasks[0]!, tasks[1]!)).toBe(true);
  });
});
