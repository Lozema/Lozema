import { expect, test } from 'vitest';
import type { CalendarEvent } from './events';
import { eventAt, movedBy, placeOf, stretchedBy } from './move';

const event = (start: string, end?: string): CalendarEvent => ({ id: '1', title: 'a', start, end });
const ZONES = ['Africa/Cairo', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Asia/Kathmandu', 'UTC'];

test('a day stays the same day in every zone, there and back', () => {
  for (const zone of ZONES) {
    const place = placeOf(event('2026-12-22', '2026-12-24'), zone);
    expect(place).toEqual({ start: '2026-12-22', end: '2026-12-24' });
    expect(movedBy(place, 1440)).toEqual({ start: '2026-12-23', end: '2026-12-25' });
    expect(eventAt(event('2026-12-22'), { start: '2026-12-31' }, zone).start).toBe('2026-12-31');
  }
});

test('an hour moves by the clocks of the zone, also over midnight and over a change of the clocks', () => {
  const place = placeOf(event('2026-12-22T08:00:00Z', '2026-12-22T09:30:00Z'), 'Africa/Cairo');
  expect(place).toEqual({ start: '2026-12-22T10:00', end: '2026-12-22T11:30' });
  expect(movedBy(place, -11 * 60)).toEqual({ start: '2026-12-21T23:00', end: '2026-12-22T00:30' });
  expect(movedBy({ start: '2026-04-23T10:00' }, 1440)).toEqual({ start: '2026-04-24T10:00', end: undefined });
  for (const zone of ZONES) {
    const there = eventAt(event('2026-12-22T08:00:00Z'), { start: '2026-12-22T10:00', end: '2026-12-22T11:30' }, zone);
    expect(placeOf(there, zone)).toEqual({ start: '2026-12-22T10:00', end: '2026-12-22T11:30' });
  }
});

test('an hour that the clocks jump over is shown an hour later', () => {
  /* In Cairo 24 April 2026 begins at one o'clock. */
  expect(placeOf(eventAt(event('2026-04-23T08:00:00Z'), { start: '2026-04-24T00:30' }, 'Africa/Cairo'), 'Africa/Cairo').start).toBe('2026-04-24T01:30');
});

test('the end never comes before the start', () => {
  expect(stretchedBy({ start: '2026-12-22' }, 2 * 1440)).toEqual({ start: '2026-12-22', end: '2026-12-24' });
  expect(stretchedBy({ start: '2026-12-22', end: '2026-12-23' }, -3 * 1440)).toEqual({ start: '2026-12-22', end: '2026-12-22' });
  expect(stretchedBy({ start: '2026-12-22T10:00' }, 30)).toEqual({ start: '2026-12-22T10:00', end: '2026-12-22T11:00' });
  expect(stretchedBy({ start: '2026-12-22T23:30', end: '2026-12-22T23:45' }, 30)).toEqual({ start: '2026-12-22T23:30', end: '2026-12-23T00:15' });
  expect(stretchedBy({ start: '2026-12-22T10:00', end: '2026-12-22T11:00' }, -600)).toEqual({ start: '2026-12-22T10:00', end: '2026-12-22T10:15' });
});
