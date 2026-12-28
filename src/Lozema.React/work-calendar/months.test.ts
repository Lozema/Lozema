import { addDays } from '@lozema/core';
import { describe, expect, test } from 'vitest';
import { addSeconds, readClock, writeClock } from './clock';
import { gregorianMonths, hijriMonths, weeksOf } from './months';
import { hijriDate, hijriOf } from './umalqura';

/* The first day of each Hijri year and its months, L with 30 days and s with 29, as the Umm al-Qura calendar was published.
   Taken from the table in the Python package hijridate 2.7.0 (MIT), and the same in `UmAlQuraCalendar` of .NET. */
const published = [
  [1440, '2018-09-11', 'sLsLLLsLsLss'],
  [1441, '2019-08-31', 'LsLsLLsLLsLs'],
  [1442, '2020-08-20', 'sLsLsLsLLsLs'],
  [1443, '2021-08-09', 'LsLsLsLsLsLL'],
  [1444, '2022-07-30', 'sLsLLssLsLsL'],
  [1445, '2023-07-19', 'sLLLsLssLssL'],
  [1446, '2024-07-07', 'sLLLsLLssLss'],
  [1447, '2025-06-26', 'LsLLLsLsLsLs'],
  [1448, '2026-06-16', 'sLsLLsLLsLsL'],
  [1449, '2027-06-06', 'ssLsLsLLsLLs'],
  [1450, '2028-05-25', 'LsLssLsLsLLs'],
  [1451, '2029-05-14', 'LLsLssLsLsLs'],
  [1452, '2030-05-03', 'LLLsLssLsLsL'],
  [1453, '2031-04-23', 'sLLLssLsLsLs'],
  [1454, '2032-04-11', 'sLLLsLsLsLsL'],
  [1455, '2033-04-01', 'ssLLsLsLLsLs'],
  [1456, '2034-03-21', 'LssLsLsLLLsL'],
  [1457, '2035-03-11', 'sLssLssLLsLL'],
  [1458, '2036-02-28', 'LsLssLssLLsL'],
  [1459, '2037-02-16', 'LLsLssLssLLs'],
  [1460, '2038-02-05', 'LLsLsLsLssLL'],
] as const;

describe('Umm al-Qura', () => {
  test('known days, also at the ends of the table and beyond it', () => {
    expect(hijriOf('2018-09-11')).toEqual({ year: 1440, month: 1, day: 1 });
    expect(hijriOf('2026-12-22')).toEqual({ year: 1448, month: 7, day: 13 });
    expect(hijriOf('2077-11-16')).toEqual({ year: 1500, month: 12, day: 30 });
    expect(hijriOf('2077-11-17').year).toBe(1501);
    expect(hijriOf('1960-01-01').year).toBe(1379);
    expect([hijriDate('2026-12-22', { language: 'en' }), hijriDate('2026-12-22', { language: 'ar' })]).toEqual(['13 Rajab 1448 AH', '13 رجب 1448 هـ']);
  });
  test.for(published)('%d begins on %s, and its months are %s', ([year, begins, lengths]) => {
    let first: string = begins;
    [...lengths].forEach((length, index) => {
      const name = `${index + 1}/${year}`;
      const days = length === 'L' ? 30 : 29;
      expect([name, hijriMonths.start(first), hijriMonths.start(addDays(first, days - 1))]).toEqual([name, first, first]);
      expect([name, hijriMonths.add(first, 1)]).toEqual([name, addDays(first, days)]);
      expect([name, hijriMonths.add(addDays(first, days), -1)]).toEqual([name, first]);
      expect([name, weeksOf(first, hijriMonths, 0).flat().filter(Boolean).length]).toEqual([name, days]);
      first = addDays(first, days);
    });
  });
  test('the 30th becomes the 29th in a short month, and a year on is twelve months on', () => {
    /* 1447 begins with a month of 30 days and one of 29. */
    expect(hijriMonths.add(addDays('2025-06-26', 29), 1)).toBe(addDays('2025-06-26', 30 + 28));
    expect(hijriMonths.add('2025-06-26', 12)).toBe('2026-06-16');
    expect(hijriMonths.add('2026-06-16', -12)).toBe('2025-06-26');
  });
});

test('the weeks of a Gregorian month begin on the day of the settings', () => {
  const [first] = weeksOf('2026-12-01', gregorianMonths, 6);
  expect(first).toEqual([null, null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']);
  expect(weeksOf('2026-12-01', gregorianMonths, 0)).toHaveLength(5);
});

describe('a time to the second', () => {
  test.for([['9:30:05', '09:30:05'], ['21.30.59', '21:30:59'], ['9:30', '09:30:00'], ['9', '09:00:00'], ['٩:٣٠:٠٥ م', '21:30:05'], ['12:00:01 AM', '00:00:01'], ['24:00:00', null], ['9:30:60', null], ['9:61:00', null], ['13:00:00 PM', null], ['x', null]] as const)('%s is %s', ([typed, time]) => {
    expect(readClock(typed)).toBe(time);
  });
  test('it is written as it is read', () => {
    expect(writeClock('21:30:05', { language: 'en' }, false, true)).toBe('21:30:05');
    expect(writeClock('21:30:05', { language: 'en' }, true, true)).toBe('9:30:05 PM');
    expect(writeClock('21:30:05', { language: 'en' }, true, false)).toBe('9:30 PM');
    expect(writeClock('21:30:05', { language: 'ar', digits: 'arab' }, false, true)).toBe('٢١:٣٠:٠٥');
    for (const hour12 of [true, false]) expect(readClock(writeClock('00:05:09', { language: 'ar' }, hour12, true))).toBe('00:05:09');
  });
  test('it goes over midnight', () => {
    expect(addSeconds('23:59:59', 1)).toBe('00:00:00');
    expect(addSeconds('00:10:00', -3600)).toBe('23:10:00');
  });
});
