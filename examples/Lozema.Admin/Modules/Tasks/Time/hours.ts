import { addDays, normalize, parseNumber } from '@lozema/core';

export type TimeState = 'open' | 'submitted' | 'approved' | 'returned';
/** A row of the server's TimeEntryItem. Without a title the task is gone, or the reader may not see it. */
export interface Entry {
  TimeEntryId: number;
  UserId: number;
  UserName: string;
  TaskId?: number;
  Title?: string;
  ProjectName?: string;
  Day: string;
  Minutes: number;
  Note?: string;
  IsBillable: boolean;
  ByTimer: boolean;
  State: TimeState;
  ReviewerName?: string;
  ReviewNote?: string;
  Version: number;
}
export interface TimerNow { TaskId?: number; Title?: string; Day: string; Seconds: number; IsRunning: boolean }
export interface Sum { Id?: number; Day?: string; Name?: string; Minutes: number; Billable: number; Approved: number; Estimated?: number }
export interface TimePerson { UserId: number; Name: string; Minutes: number; Waiting: number; OldestWaiting?: string }

/** 90 is `1:30`. Show it inside `.lz-num` with `dir="ltr"`. */
export const hoursOf = (minutes: number): string => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
/** 3725 is `1:02:05`. */
export const clockOf = (seconds: number): string => `${hoursOf(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;

/** Reads `1:30` and `1.5` as an hour and a half, in either digits. Null for anything else, and for more than a day. */
export function minutesOf(typed: string): number | null {
  const parts = /^(\d{1,2}):([0-5]\d)$/.exec(normalize(typed));
  const hours = parts ? null : parseNumber(typed);
  const minutes = parts ? Number(parts[1]) * 60 + Number(parts[2]) : hours === null ? Number.NaN : Math.round(hours * 60);
  return minutes >= 1 && minutes <= 24 * 60 ? minutes : null;
}

export const sumOf = (entries: readonly Pick<Entry, 'Minutes'>[]): number => entries.reduce((sum, one) => sum + one.Minutes, 0);
/** The person can still change it. */
export const isOwn = (entry: Entry): boolean => entry.State === 'open' || entry.State === 'returned';
export const daysFrom = (first: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(first, i));

/** One line for each task of a sheet, by the name of the task. Work whose name the reader may not see is one line. */
export function sheetOf(entries: readonly Entry[]): { TaskId?: number | undefined; Title?: string | undefined; days: Map<string, number>; Minutes: number }[] {
  const lines = new Map<number, { TaskId?: number | undefined; Title?: string | undefined; days: Map<string, number>; Minutes: number }>();
  for (const { TaskId, Title, Day, Minutes } of entries) {
    const day = Day.slice(0, 10);
    const line = lines.get(TaskId ?? 0) ?? { TaskId, Title, days: new Map<string, number>(), Minutes: 0 };
    line.days.set(day, (line.days.get(day) ?? 0) + Minutes);
    line.Minutes += Minutes;
    lines.set(TaskId ?? 0, line);
  }
  return [...lines.values()].toSorted((a, b) => Number(!a.Title) - Number(!b.Title) || (a.Title ?? '').localeCompare(b.Title ?? '', 'ar'));
}
