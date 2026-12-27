import { expect, test } from 'vitest';
import { loadOf, sumOf } from './load';

const tasks = [
  { id: 'phase', text: 'Phase', start: '', end: '' },
  { id: 'a', parent: 'phase', text: 'A', start: '2026-12-20', end: '2026-12-26' },
  { id: 'b', parent: 'phase', text: 'B', start: '2026-12-23', end: '2026-12-28', daysOff: [5] },
];

test('hours add up by day, and days off of the person or the task have none', () => {
  const [sara] = loadOf({ people: [{ id: 'sara', text: 'Sara' }], tasks, daysOff: [5, 6], work: [{ task: 'a', person: 'sara', hours: 5 }, { task: 'b', person: 'sara', hours: 4 }] });
  expect(Object.fromEntries(sara!.hours)).toEqual({ '2026-12-20': 5, '2026-12-21': 5, '2026-12-22': 5, '2026-12-23': 9, '2026-12-24': 9, '2026-12-27': 4, '2026-12-28': 4 });
  expect(sara!.over).toEqual(['2026-12-23', '2026-12-24']);
  /* The person is off on Saturday, though the task is not. */
  expect(sara!.tasks[1]!.hours.has('2026-12-26')).toBe(false);
  expect(sumOf(sara!, '2026-12-20', 7)).toEqual({ hours: 33, time: 40, over: 2 });
});

test('without hours the whole day is taken, and own days off replace those of the plan', () => {
  const [omar] = loadOf({ people: [{ id: 'omar', text: 'Omar', hours: 4, daysOff: ['2026-12-21'] }], tasks, daysOff: [5, 6], work: [{ task: 'a', person: 'omar' }] });
  expect(omar!.hours.get('2026-12-25')).toBeUndefined();
  expect(omar!.isOff('2026-12-25')).toBe(false);
  expect(omar!.hours.get('2026-12-20')).toBe(4);
  expect(omar!.over).toEqual([]);
});

test('a task that lies wholly in days off is there without hours', () => {
  const [huda] = loadOf({ people: [{ id: 'huda', text: 'Huda', daysOff: [0, 1, 2, 3, 4, 5, 6] }], tasks, work: [{ task: 'a', person: 'huda' }, { task: 'gone', person: 'huda' }, { task: 'a', person: 'nobody' }] });
  expect(huda!.tasks.map(one => [one.id, one.hours.size])).toEqual([['a', 0]]);
});

test('parts of an hour do not make too much of a full day', () => {
  const parts = Array.from({ length: 10 }, (_, at) => ({ id: `${at}`, text: '', start: '2026-12-20', end: '2026-12-20' }));
  const [one] = loadOf({ people: [{ id: 'x', text: 'X', hours: 1 }], tasks: parts, work: parts.map(({ id }) => ({ task: id, person: 'x', hours: 0.1 })) });
  expect(one!.over).toEqual([]);
});

test('a phase takes its days from what is below it', () => {
  const [one] = loadOf({ people: [{ id: 'x', text: 'X' }], tasks, work: [{ task: 'phase', person: 'x' }] });
  expect([one!.tasks[0]!.start, one!.tasks[0]!.end]).toEqual(['2026-12-20', '2026-12-28']);
});
