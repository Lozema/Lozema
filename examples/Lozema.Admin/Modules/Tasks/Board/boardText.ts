import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskBoard.${key}`), ...values);
