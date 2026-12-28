import { stringFormat } from '@serenity-is/corelib';
import { reader, say } from '../../Shared/page.tsx';

const DAY = 1440;
/* The browser knows the forms of each number: ساعة، ساعتان، 3 ساعات. */
const long = (unit: 'day' | 'hour' | 'minute', amount: number) => new Intl.NumberFormat(`${reader.language}-u-nu-latn`, { style: 'unit', unit, unitDisplay: 'long' }).format(amount);

/** 90 as "90 minutes before it is due", 1440 as "1 day before", below zero as after it, and 0 as the due time itself. */
export function beforeText(minutes: number): string {
  if (!minutes) return say('Site.TaskReminders.OnTime');
  const size = Math.abs(minutes);
  return stringFormat(say(`Site.TaskReminders.${minutes > 0 ? 'BeforeDue' : 'AfterDue'}`), size % DAY === 0 ? long('day', size / DAY) : size % 60 === 0 ? long('hour', size / 60) : long('minute', size));
}
