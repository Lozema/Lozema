import { addDays, formatDate } from '@lozema/core';
import { stringFormat } from '@serenity-is/corelib';
import { reader, say } from '../../Shared/page.tsx';

export type Unit = 'day' | 'week' | 'month' | 'year';
/** RecurrenceRule of the server. */
export interface Rule {
  Unit: Unit;
  Every: number;
  Weekdays: number[];
  WeekStart: number;
  InMonth: 'date' | 'weekday' | 'firstWork' | 'lastWork';
  MonthDay?: number | null;
  Nth: number;
  Weekday: number;
  OnDayOff: 'keep' | 'before' | 'after';
  AfterCompletion: boolean;
  From: string;
  Until?: string | null;
  Times?: number | null;
}

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskRecurrence.${key}`), ...values);
export const UNITS = { day: 'Day', week: 'Week', month: 'Month', year: 'Year' } as const satisfies Record<Unit, string>;
export const IN_MONTH = { date: 'OnDate', weekday: 'OnWeekday', firstWork: 'FirstWork', lastWork: 'LastWork' } as const satisfies Record<Rule['InMonth'], string>;
export const DAY_OFF = { keep: 'Keep', before: 'Before', after: 'After' } as const satisfies Record<Rule['OnDayOff'], string>;
export const NTH = { '1': 'First', '2': 'Second', '3': 'Third', '4': 'Fourth', '-1': 'Last' } as const;

const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-nu-latn`;
const SUNDAY = '2027-01-03';
/** 0 is Sunday. */
export const weekday = (day: number): string => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${addDays(SUNDAY, day)}T00:00Z`));
export const dayText = (day: string): string => formatDate(day.slice(0, 10), reader);
/** "3 weeks", in the grammar of the language. */
const span = (rule: Rule) => (rule.Every === 1 ? text(UNITS[rule.Unit]) : new Intl.NumberFormat(locale, { style: 'unit', unit: rule.Unit, unitDisplay: 'long' }).format(rule.Every));

export const newRule = (from: string): Rule => ({ Unit: 'week', Every: 1, Weekdays: [], WeekStart: 0, InMonth: 'date', MonthDay: null, Nth: 1, Weekday: new Date(`${from}T00:00Z`).getUTCDay(), OnDayOff: 'keep', AfterCompletion: false, From: from, Until: null, Times: null });

/** The rule as facts: what they are called and what they are. */
export function factsOf(rule: Rule): [string, string][] {
  const date = String(rule.MonthDay ?? Number(rule.From.slice(8, 10)));
  const days = rule.Weekdays.length ? rule.Weekdays : [new Date(`${rule.From.slice(0, 10)}T00:00Z`).getUTCDay()];
  return [
    [text('Every'), span(rule)],
    ...(rule.AfterCompletion ? [] : rule.Unit === 'week' ? [[text('On'), days.map(weekday).join(reader.language === 'ar' ? '، ' : ', ')] as [string, string]]
      : rule.Unit === 'month' ? [[text('InMonth'), rule.InMonth === 'date' ? date : rule.InMonth === 'weekday' ? `${weekday(rule.Weekday)} ${text(NTH[String(rule.Nth) as keyof typeof NTH])}` : text(IN_MONTH[rule.InMonth])] as [string, string]] : []),
    ...(rule.OnDayOff === 'keep' ? [] : [[text('DayOff'), text(DAY_OFF[rule.OnDayOff])] as [string, string]]),
    ...(rule.Until ? [[text('Until'), dayText(rule.Until)] as [string, string]] : rule.Times ? [[text('TimesCount'), String(rule.Times)] as [string, string]] : []),
  ];
}
