import { expect, test } from 'vitest';
import { datesOf, rowsOf, spanOf, type Line } from './plan.ts';
import { columnsOf, pathOf, placeOf, rangeOf, runsOff } from './scale.ts';

const line = (TaskId: number, part: Partial<Line> = {}): Line => ({ TaskId, Level: 1, HasSubtasks: false, Title: String(TaskId), Kind: 'task', StatusName: '', StatusTone: 'neutral', State: 'todo', Priority: 'none', Progress: 0, IsOverdue: false, Version: 1, MayEdit: true, ...part });
const words = { milestones: 'm', noSection: 'none' };

test('the range holds the plan and today and begins with a month', () => {
  expect(rangeOf('2026-11-20', '2026-12-10', '2026-12-24', 'days', 100)).toEqual({ first: '2026-11-01', last: '2027-01-01' });
  expect(rangeOf(undefined, undefined, '2026-12-24', 'days', 3600).last).toBe('2027-03-11');
});

test('columns are weeks of the company, months and quarters of the year', () => {
  expect(columnsOf({ first: '2026-12-01', last: '2026-12-14' }, 'week', 6)).toEqual([{ day: '2026-11-28', days: 7 }, { day: '2026-12-05', days: 7 }, { day: '2026-12-12', days: 7 }]);
  expect(columnsOf({ first: '2026-12-01', last: '2027-02-02' }, 'month', 6).map(one => one.days)).toEqual([31, 31, 28]);
  expect(columnsOf({ first: '2026-11-30', last: '2027-01-01' }, 'quarter', 6)).toEqual([{ day: '2026-10-01', days: 92 }, { day: '2027-01-01', days: 90 }]);
});

test('days off come as runs', () => {
  const weekend = (day: string) => [5, 6].includes(new Date(day).getUTCDay());
  expect(runsOff({ first: '2026-12-22', last: '2027-01-02' }, weekend)).toEqual([{ first: '2026-12-25', last: '2026-12-26' }, { first: '2027-01-01', last: '2027-01-02' }]);
});

test('a bar covers its last day too', () => {
  const range = { first: '2026-12-01', last: '2026-12-31' };
  expect(placeOf({ first: '2026-12-03', last: '2026-12-04' }, range, 'days')).toEqual({ from: 72, to: 144 });
  expect(placeOf({ first: '2026-12-01', last: '2026-12-01' }, range, 'quarters')).toEqual({ from: 0, to: 8 });
});

test('one date stays one date until the bar is stretched', () => {
  expect(spanOf(undefined, '2026-12-04')).toEqual({ first: '2026-12-04', last: '2026-12-04' });
  expect(datesOf({ DueDate: '2026-12-04' }, { first: '2026-12-08', last: '2026-12-08' })).toEqual({ StartDate: null, DueDate: '2026-12-08' });
  expect(datesOf({ StartDate: '2026-12-04' }, { first: '2026-12-08', last: '2026-12-08' })).toEqual({ StartDate: '2026-12-08', DueDate: null });
  expect(datesOf({ DueDate: '2026-12-04' }, { first: '2026-12-04', last: '2026-12-08' })).toEqual({ StartDate: '2026-12-04', DueDate: '2026-12-08' });
  expect(datesOf({ StartDate: '2026-12-01', DueDate: '2026-12-04' }, { first: '2026-12-08', last: '2026-12-08' })).toEqual({ StartDate: '2026-12-08', DueDate: '2026-12-08' });
});

test('lines stand under their section and task, and a closed one takes everything below with it', () => {
  const tasks = [line(1), line(2, { SectionId: 5, HasSubtasks: true }), line(3, { SectionId: 5, ParentId: 2, Level: 2 }), line(4, { SectionId: 5, ParentId: 3, Level: 3 }), line(6, { SectionId: 7 })];
  const parts = [{ Id: 5, Name: 'a' }, { Id: 7, Name: 'b' }];
  const ids = (closed: string[]) => rowsOf(tasks, parts, [{ Id: 9, Name: 'x', DueDate: '2026-12-01' }, { Id: 8, Name: 'y' }], new Set(closed), words).map(row => row.id);
  expect(ids([])).toEqual(['milestones', 'm9', 's0', '1', 's5', '2', '3', '4', 's7', '6']);
  expect(ids(['2', 'milestones'])).toEqual(['milestones', 's0', '1', 's5', '2', 's7', '6']);
  expect(ids(['s5', 'milestones'])).toEqual(['milestones', 's0', '1', 's5', 's7', '6']);
  expect(rowsOf(tasks.slice(0, 1), [], [], new Set(), words).map(row => row.id)).toEqual(['1']);
});

test('a line leaves and reaches the ends that its kind counts', () => {
  const [a, b] = [{ from: 0, to: 100, y: 20 }, { from: 150, to: 250, y: 60 }];
  expect(pathOf('fs', a, b, 20)).toBe('M100 20H110V60H150');
  expect(pathOf('fs', b, a, 20)).toBe('M250 60H260V40H-10V20H0');
  expect(pathOf('ss', a, b, 20)).toBe('M0 20H-10V60H150');
  expect(pathOf('ff', a, b, 20)).toBe('M100 20H260V60H250');
  expect(pathOf('sf', b, a, 20)).toBe('M150 60H140V20H100');
});
