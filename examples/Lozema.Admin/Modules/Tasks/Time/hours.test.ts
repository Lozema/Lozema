import { describe, expect, test } from 'vitest';
import { clockOf, daysFrom, hoursOf, minutesOf, sheetOf, type Entry } from './hours.ts';

describe('hours', () => {
  test.each([['1:30', 90], ['0:05', 5], ['1.5', 90], ['١:٣٠', 90], ['٢', 120], [' 24:00 ', 1440], ['0.25', 15]])('reads %s', (typed, minutes) => expect(minutesOf(typed)).toBe(minutes));
  test.each(['', '0', '1:60', '24:01', '25', '-1', 'x', '1:5'])('refuses "%s"', typed => expect(minutesOf(typed)).toBeNull());
  test('are written so that they are read as the same', () => {
    for (const minutes of [1, 59, 60, 61, 605, 1440]) expect(minutesOf(hoursOf(minutes))).toBe(minutes);
    expect(clockOf(3725)).toBe('1:02:05');
  });
});

describe('a sheet', () => {
  const entry = (TaskId: number | undefined, Day: string, Minutes: number) => ({ TaskId, Title: TaskId && `مهمة ${TaskId}`, Day: `${Day}T00:00:00`, Minutes }) as Entry;
  test('has one line for each task, and one for all work without a name', () => {
    const lines = sheetOf([entry(undefined, '2027-01-03', 5), entry(2, '2027-01-03', 30), entry(1, '2027-01-04', 10), entry(2, '2027-01-03', 15), entry(undefined, '2027-01-04', 7)]);
    expect(lines.map(line => [line.TaskId, line.Minutes])).toEqual([[1, 10], [2, 45], [undefined, 12]]);
    expect(lines[1]!.days.get('2027-01-03')).toBe(45);
  });
  test('has seven days, also over the end of a year', () => expect(daysFrom('2026-12-27').at(-1)).toBe('2027-01-02'));
});
