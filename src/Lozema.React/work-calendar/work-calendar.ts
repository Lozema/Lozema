/* A calendar with weeks, marks and Hijri months, and a time to the second. A file of its own: `import { WorkCalendar } from '@lozema/react/work-calendar'`.
   Its styles are in `lozema-work-calendar.css`. */
export { HijriCalendar, WorkCalendar, type CalendarMark, type MarkKind, type WorkCalendarProps } from './MonthGrid';
export { ClockInput, type ClockInputProps } from './ClockField';
export { hijriDate, hijriOf, type HijriDay } from './umalqura';
