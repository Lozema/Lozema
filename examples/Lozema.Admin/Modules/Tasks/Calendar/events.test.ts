import { expect, test } from 'vitest';
import { datesAt, dayOffOf, eventOf, idOf, placeOf, type CalendarItem } from './events.ts';

const item = (part: Partial<CalendarItem>): CalendarItem => ({ TaskId: 7, Title: 'a', Repeats: false, Kind: 'task', State: 'todo', Priority: 'none', IsOverdue: false, Version: 1, MayEdit: true, ...part });
const words = { Overdue: 'late', Planned: 'planned', Repeats: 'repeats' };
const at = (part: Partial<CalendarItem>, zone = 'Africa/Cairo') => { const { start, end } = eventOf(item(part), zone, words); return [start, end]; };

test('days pass through no zone, hours are those of the reader', () => {
  for (const zone of ['Pacific/Kiritimati', 'America/Los_Angeles', 'Africa/Cairo']) expect(at({ Start: '2026-12-22', End: '2026-12-24' }, zone)).toEqual(['2026-12-22', '2026-12-24']);
  expect(at({ End: '2026-12-22' })).toEqual(['2026-12-22', undefined]);
  expect(at({ Start: '2026-12-22' })).toEqual(['2026-12-22', undefined]);
  expect(at({ End: '2026-12-22T14:00' }).map(one => one && new Date(one).toISOString())).toEqual(['2026-12-22T12:00:00.000Z', undefined]);
  expect(at({ Start: '2026-12-22', End: '2026-12-24T14:00' })).toEqual(['2026-12-22', '2026-12-24']);
});

test('the new place is stored in the way in which the task had its dates', () => {
  expect(datesAt(item({ End: '2026-12-22' }), { start: '2026-12-25' })).toEqual({ Start: null, End: '2026-12-25' });
  expect(datesAt(item({ End: '2026-12-22' }), { start: '2026-12-22', end: '2026-12-25' })).toEqual({ Start: '2026-12-22', End: '2026-12-25' });
  expect(datesAt(item({ Start: '2026-12-22' }), { start: '2026-12-25' })).toEqual({ Start: '2026-12-25', End: null });
  expect(datesAt(item({ Start: '2026-12-22', End: '2026-12-24T14:00' }), { start: '2026-12-23', end: '2026-12-25' })).toEqual({ Start: '2026-12-23', End: '2026-12-25T14:00' });
  expect(datesAt(item({ Start: '2026-12-22T09:00', End: '2026-12-22T14:00' }), { start: '2026-12-23T09:00', end: '2026-12-23T14:00' })).toEqual({ Start: '2026-12-23T09:00', End: '2026-12-23T14:00' });
});

test('a task with one date keeps one, though the calendar gives it a length', () => {
  const zone = 'Africa/Cairo';
  const moved = (part: Partial<CalendarItem>, start: string, end?: string) => placeOf({ event: eventOf(item(part), zone, words), start, end }, zone);
  expect(moved({ End: '2026-12-22T14:00' }, '2026-12-22T14:15:00+02:00', '2026-12-22T14:45:00+02:00')).toEqual({ start: '2026-12-22T14:15' });
  expect(moved({ End: '2026-12-22' }, '2026-12-23T09:00:00+02:00', '2026-12-23T10:00:00+02:00')).toEqual({ start: '2026-12-23T09:00' });
  expect(moved({ End: '2026-12-22T14:00' }, '2026-12-22T14:00:00+02:00', '2026-12-22T15:00:00+02:00')).toEqual({ start: '2026-12-22T14:00', end: '2026-12-22T15:00' });
  expect(moved({ Start: '2026-12-22T09:00', End: '2026-12-22T09:30' }, '2026-12-23T09:00:00+02:00', '2026-12-23T09:30:00+02:00')).toEqual({ start: '2026-12-23T09:00', end: '2026-12-23T09:30' });
  expect(moved({ Start: '2026-12-22', End: '2026-12-23' }, '2026-12-24', '2026-12-25')).toEqual({ start: '2026-12-24', end: '2026-12-25' });
});

test('a planned day is no task yet, and signs come with words', () => {
  expect(idOf(item({ Planned: '2026-12-29' }))).toBe('7@2026-12-29');
  expect(eventOf(item({ End: '2026-12-29', Planned: '2026-12-29', Repeats: true }), 'UTC', words)).toMatchObject({ fixed: true, sign: { text: 'planned' } });
  expect(eventOf(item({ End: '2026-12-20', IsOverdue: true, Repeats: true }), 'UTC', words)).toMatchObject({ tone: 'danger', sign: { text: 'late' } });
});

test('days off: the holiday has a name, Friday and Saturday have none', () => {
  const off = dayOffOf({ FirstDay: 6, WorkDays: [0, 1, 2, 3, 4], Holidays: [{ First: '2026-01-07', Last: '2026-01-07', Name: 'x' }] });
  expect(['2026-01-07', '2026-01-09', '2026-01-10', '2026-01-11'].map(off)).toEqual(['x', '', '', null]);
});
