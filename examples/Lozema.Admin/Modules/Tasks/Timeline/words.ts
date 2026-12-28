import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';

/** Of `TimelinePageTexts`. */
export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskTimeline.${key}`), ...values);
