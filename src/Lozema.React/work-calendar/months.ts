import { addDays, addMonths, daysBetween, weekStart, type Weekday } from '@lozema/core';
import { hijriOf } from './umalqura';

/** The months of one calendar over Gregorian days. Every date is written as `2026-12-22`. */
export interface Months {
  /** The first day of the month that a day is in. */
  start: (date: string) => string;
  /** The same day so many months on, or the last one of a month that is too short. */
  add: (date: string, months: number) => string;
}

export const gregorianMonths: Months = { start: date => `${date.slice(0, 8)}01`, add: addMonths };

const dayOf = (date: string) => hijriOf(date).day;
const startOf = (date: string) => addDays(date, 1 - dayOf(date));
/* A month has 29 or 30 days, and only the table knows which. */
const nextOf = (first: string) => (dayOf(addDays(first, 29)) === 1 ? addDays(first, 29) : addDays(first, 30));

/** Umm al-Qura, as published in Saudi Arabia. */
export const hijriMonths: Months = {
  start: startOf,
  add: (date, months) => {
    let first = startOf(date);
    for (let i = 0; i < months; i++) first = nextOf(first);
    for (let i = 0; i > months; i--) first = startOf(addDays(first, -1));
    return addDays(first, Math.min(dayOf(date), daysBetween(first, nextOf(first))) - 1);
  },
};

/** The weeks of the month that begins on `first`. Days of other months are `null`. */
export const weeksOf = (first: string, months: Months, begins: Weekday): (string | null)[][] => {
  const next = months.add(first, 1);
  const weeks: (string | null)[][] = [];
  for (let day = weekStart(first, begins); day < next; day = addDays(day, 7)) weeks.push(Array.from({ length: 7 }, (_, at) => addDays(day, at)).map(one => (one >= first && one < next ? one : null)));
  return weeks;
};
