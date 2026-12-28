import { expect, test } from 'vitest';
import type { CalendarEvent } from './events';
import { movedBy, toHours, toWhole } from './moves';

const zone = 'Asia/Riyadh';
const call: CalendarEvent = { id: 'a', title: 'A', start: '2026-12-22T07:00:00Z', end: '2026-12-22T08:30:00Z' };
const count: CalendarEvent = { id: 'b', title: 'B', start: '2026-12-22', end: '2026-12-23' };

test('an event with hours keeps its length, and is never shorter than one step', () => {
  expect(movedBy(call, { days: 1, minutes: -30 }, zone, 15)).toEqual({ start: '2026-12-23T09:30:00+03:00', end: '2026-12-23T11:00:00+03:00' });
  expect(movedBy(call, { minutes: -600, part: 'end' }, zone, 15)).toEqual({ start: '2026-12-22T10:00:00+03:00', end: '2026-12-22T10:15:00+03:00' });
  /* Without an end it is drawn as half an hour, and that is what moves. */
  expect(movedBy({ ...call, end: undefined }, { minutes: 60 }, zone, 15)).toEqual({ start: '2026-12-22T11:00:00+03:00', end: '2026-12-22T11:30:00+03:00' });
});

test('whole days move by days, and take hours or give them up', () => {
  expect(movedBy(count, { days: 2, minutes: 45 }, zone, 15)).toEqual({ start: '2026-12-24', end: '2026-12-25' });
  expect(movedBy(count, { days: 2, part: 'end' }, zone, 15)).toEqual({ start: '2026-12-22', end: '2026-12-25' });
  expect(movedBy(count, { days: -5, part: 'end' }, zone, 15)).toEqual({ start: '2026-12-22', end: '2026-12-22' });
  expect(toHours('2026-12-24', 23 * 60 + 30, zone)).toEqual({ start: '2026-12-24T23:00:00+03:00', end: '2026-12-25T00:00:00+03:00' });
  expect(toWhole(call, zone, 1)).toEqual({ start: '2026-12-23', end: undefined });
  expect(toWhole({ ...call, end: '2026-12-22T21:00:00Z' }, zone)).toEqual({ start: '2026-12-22', end: undefined });
  expect(toWhole({ ...call, end: '2026-12-23T01:00:00Z' }, zone)).toEqual({ start: '2026-12-22', end: '2026-12-23' });
});
