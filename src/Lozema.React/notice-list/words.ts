import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { high: 'مهم', unread: 'غير مقروء', other: 'أخرى', reason: 'السبب', needed: 'اكتب السبب.', cancel: 'إلغاء', done: 'تم.', failed: 'تعذّر التنفيذ. حاول مرة أخرى.', none: 'لا إشعارات بعد' },
  en: { high: 'Important', unread: 'Unread', other: 'Other', reason: 'Reason', needed: 'Enter the reason.', cancel: 'Cancel', done: 'Done.', failed: 'This did not work. Try again.', none: 'No notices yet' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
