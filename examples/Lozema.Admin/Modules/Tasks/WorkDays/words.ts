import { say } from '../../Shared/page.tsx';

/** Of `WorkDaysFormTexts`. */
export const text = (key: string): string => say(`Site.WorkDaysForm.${key}`);

export interface Holiday { HolidayId?: number; ArabicName?: string; EnglishName?: string; FirstDate: string; LastDate: string; EveryYear: boolean }
