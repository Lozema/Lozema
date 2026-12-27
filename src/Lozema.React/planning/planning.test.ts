import { expect, test } from 'vitest';
import { hoursOf, lanesOf, momentsOf, periodOf, shifted, takingsOf, type SchedulerEvent } from './hours';
import { circleOf, earliest, isBroken, kindOf, LINK_KINDS, pathOf, readLink } from './links';
import { columnsOf, isOff, linesOf, rangeOf, shiftedDays, type GanttTask } from './tasks';

const zone = 'Asia/Riyadh';
const event = (part: Partial<SchedulerEvent> = {}): SchedulerEvent => ({ id: 'a', title: 'A', start: '2026-12-22T07:00:00Z', end: '2026-12-22T08:30:00Z', row: 'one', ...part });
const day = { from: '2026-12-22', to: '2026-12-22' };

test('an event stands at the time of the clocks there, on each of its days', () => {
  expect(takingsOf([event()], day, zone)).toMatchObject([{ day: '2026-12-22', from: 600, to: 690, row: 'one' }]);
  expect(takingsOf([event({ days: ['2026-12-22', '2026-12-24', '2027-01-05'] })], { from: '2026-12-20', to: '2026-12-26' }, zone).map(one => one.key)).toEqual(['a 2026-12-22', 'a 2026-12-24']);
  expect(takingsOf([event()], { from: '2026-12-23', to: '2026-12-23' }, zone)).toEqual([]);
});

test('what goes on after midnight is there on both days, what ends at midnight is not', () => {
  const night = event({ start: '2026-12-22T19:00:00Z', end: '2026-12-22T23:00:00Z' });
  expect(takingsOf([night], { from: '2026-12-23', to: '2026-12-23' }, zone)).toMatchObject([{ day: '2026-12-22', from: 1320, to: 1560 }]);
  expect(takingsOf([event({ start: '2026-12-22T19:00:00Z', end: '2026-12-22T21:00:00Z' })], { from: '2026-12-23', to: '2026-12-23' }, zone)).toEqual([]);
  expect(hoursOf(takingsOf([night], { from: '2026-12-23', to: '2026-12-23' }, zone), '2026-12-23', [{ from: '08:00', to: '18:00' }])).toEqual({ from: 0, to: 1080 });
});

test('moving keeps the length, stretching never turns it around', () => {
  const [one] = takingsOf([event()], day, zone);
  expect(shifted(one!, 30, 'all', 15)).toMatchObject({ from: 630, to: 720 });
  expect(shifted(one!, 600, 'start', 15)).toMatchObject({ from: 675, to: 690 });
  expect(shifted(one!, -600, 'end', 15)).toMatchObject({ from: 600, to: 615 });
  expect(momentsOf(shifted(one!, 30, 'all', 15), zone)).toEqual({ start: '2026-12-22T10:30:00+03:00', end: '2026-12-22T12:00:00+03:00' });
  expect(momentsOf(shifted(one!, 14 * 60, 'all', 15), zone)).toEqual({ start: '2026-12-23T00:00:00+03:00', end: '2026-12-23T01:30:00+03:00' });
});

test('a time that the clocks skip becomes the next one there is', () => {
  /* In Berlin the clocks go from 2 to 3 on 28 March 2027. */
  expect(momentsOf({ key: '', event: event(), day: '2027-03-28', from: 150, to: 240, row: 'one' }, 'Europe/Berlin').start).toBe('2027-03-28T03:30:00+02:00');
});

test('events at the same time take one lane each, and a lane is used again', () => {
  const at = (id: string, from: string, to: string) => event({ id, start: `2026-12-22T${from}:00Z`, end: `2026-12-22T${to}:00Z` });
  const { lanes, laneOf } = lanesOf(takingsOf([at('a', '07:00', '09:00'), at('b', '08:00', '08:05'), at('c', '09:00', '10:00'), at('d', '08:10', '08:30')], day, zone), day.from, 30);
  expect(lanes).toBe(3);
  expect(Object.fromEntries(laneOf)).toEqual({ 'a 2026-12-22': 0, 'b 2026-12-22': 1, 'd 2026-12-22': 2, 'c 2026-12-22': 0 });
  expect(periodOf('week', '2026-12-25', 0)).toEqual({ from: '2026-12-20', to: '2026-12-26' });
  expect(periodOf('month', '2027-01-31', 0)).toEqual({ from: '2027-01-01', to: '2027-01-31' });
  expect(periodOf('month', '2028-02-29', 6)).toEqual({ from: '2028-02-01', to: '2028-02-29' });
});

test('a day shows the hours of every row, from the first that starts to the last that ends', () => {
  expect(hoursOf([], day.from, [{ from: '08:00', to: '13:00' }, { from: '13:30', to: '18:30' }])).toEqual({ from: 480, to: 1140 });
  expect(hoursOf([], day.from, [{ from: '16:00', to: '00:00' }])).toEqual({ from: 960, to: 1440 });
});

const tasks: GanttTask[] = [
  { id: 'all', text: 'All', start: '2020-01-01', end: '2020-01-01' },
  { id: 'a', text: 'A', parent: 'all', start: '2026-12-01', end: '2026-12-10', progress: 100 },
  { id: 'b', text: 'B', parent: 'all', start: '2026-12-10', end: '2026-12-29', after: ['a'] },
  { id: 'm', text: 'M', start: '2026-12-29', end: '2026-12-29', milestone: true, after: ['b', 'gone'] },
];
test('a task with others below it takes its dates and its progress from them', () => {
  const lines = linesOf(tasks, new Set());
  expect(lines.map(one => `${one.level} ${one.task.id}`)).toEqual(['1 all', '2 a', '2 b', '1 m']);
  expect(lines[0]).toMatchObject({ start: '2026-12-01', end: '2026-12-29', progress: 33, hasMore: true });
  expect(linesOf(tasks, new Set(['all'])).map(one => one.task.id)).toEqual(['all', 'm']);
});

test('a task that starts before the one it waits for has ended is named', () => {
  expect(linesOf(tasks, new Set()).map(one => one.waits.filter(wait => wait.isBroken).map(wait => wait.text))).toEqual([[], [], ['A'], []]);
});

test('a task in a circle or under itself does not hang the page', () => {
  expect(linesOf([{ id: 'x', text: 'X', parent: 'x', start: '2026-12-01', end: '2026-12-02' }], new Set())).toHaveLength(1);
  expect(linesOf([{ id: 'x', text: 'X', parent: 'y', start: '2026-12-01', end: '2026-12-02' }, { id: 'y', text: 'Y', parent: 'x', start: '2026-12-01', end: '2026-12-02' }], new Set())).toEqual([]);
});

test('one end never passes the other, and the head covers every day once', () => {
  expect(shiftedDays({ start: '2026-12-05', end: '2026-12-07' }, 9, 'start')).toEqual({ start: '2026-12-07', end: '2026-12-07' });
  expect(shiftedDays({ start: '2026-12-05', end: '2026-12-07' }, -9, 'end')).toEqual({ start: '2026-12-05', end: '2026-12-05' });
  const range = rangeOf(linesOf(tasks, new Set()), 'weeks', 0);
  expect(range).toEqual({ from: '2026-11-22', to: '2027-01-04' });
  for (const step of ['day', 'week', 'month', 'year'] as const) expect(columnsOf(range, step, 0).reduce((all, one) => all + one.days, 0)).toBe(44);
  expect(pathOf({ x: 50, y: 20, side: 1 }, { x: 100, y: 60, side: -1 }, 40)).toBe('M50 20H58V60H100');
  expect(pathOf({ x: 100, y: 20, side: 1 }, { x: 60, y: 60, side: -1 }, 40)).toBe('M100 20H108V40H52V60H60');
});

test('each kind of link holds two ends together, with days between them or an overlap', () => {
  const [first, own] = [{ start: '2026-12-10', end: '2026-12-15' }, { start: '2026-12-16', end: '2026-12-20' }];
  const at = (kind: (typeof LINK_KINDS)[number], days = 0) => earliest({ id: 'a', kind, days }, first, {});
  expect(LINK_KINDS.map(kind => at(kind))).toEqual(['2026-12-16', '2026-12-10', '2026-12-15', '2026-12-09']);
  expect([at('endToStart', 2), at('endToStart', -3), at('startToStart', 5)]).toEqual(['2026-12-18', '2026-12-13', '2026-12-15']);
  expect(LINK_KINDS.map(kind => isBroken({ id: 'a', kind, days: 0 }, first, own))).toEqual([false, false, false, false]);
  expect(isBroken({ id: 'a', kind: 'endToStart', days: 1 }, first, own)).toBe(true);
  expect(isBroken({ id: 'a', kind: 'endToEnd', days: 6 }, first, own)).toBe(true);
  /* A milestone takes no day, so it may stand on the last day of the task before it. */
  expect(earliest(readLink('a'), first, { isMark: true })).toBe('2026-12-15');
  expect(LINK_KINDS.map(kind => kindOf(kind.startsWith('end') ? 'end' : 'start', kind.endsWith('Start') ? 'start' : 'end'))).toEqual(LINK_KINDS);
});

test('a line between two starts or two ends stands beside both bars', () => {
  expect(pathOf({ x: 50, y: 20, side: -1 }, { x: 30, y: 60, side: -1 }, 40)).toBe('M50 20H22V60H30');
  expect(pathOf({ x: 50, y: 20, side: 1 }, { x: 90, y: 60, side: 1 }, 40)).toBe('M50 20H98V60H90');
  expect(pathOf({ x: 90, y: 20, side: -1 }, { x: 40, y: 60, side: 1 }, 40)).toBe('M90 20H82V60H40');
  expect(pathOf({ x: 40, y: 60, side: -1 }, { x: 90, y: 20, side: 1 }, 40)).toBe('M40 60H32V40H98V20H90');
});

test('nothing waits for what waits for it already, also through a phase', () => {
  expect([...circleOf(tasks, 'a')].toSorted()).toEqual(['a', 'all', 'b', 'm']);
  expect([...circleOf(tasks, 'm')]).toEqual(['m']);
  const phases: GanttTask[] = [{ id: 'p', text: 'P', start: '', end: '' }, { id: 'x', text: 'X', parent: 'p', start: '', end: '' }, { id: 'q', text: 'Q', start: '', end: '', after: [{ id: 'p', kind: 'startToStart' }] }, { id: 'y', text: 'Y', parent: 'q', start: '', end: '' }, { id: 'z', text: 'Z', start: '', end: '' }];
  expect(circleOf(phases, 'x').has('y')).toBe(true);
  expect(circleOf(phases, 'x').has('z')).toBe(false);
  expect([...circleOf([{ id: 'a', after: ['b'] }, { id: 'b', after: ['a'] }], 'a')].toSorted()).toEqual(['a', 'b']);
});

test('free days are weekdays or single days', () => {
  expect(['2026-12-25', '2026-12-26', '2026-12-27'].map(one => isOff(one, [6, '2026-12-27']))).toEqual([false, true, true]);
});
