import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';

/** Of `CalendarPageTexts`. */
export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskCalendar.${key}`), ...values);
