import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* `#` stands for the name of the record. */
const words = {
  ar: { show: 'عرض سريع: #', open: 'فتح السجل', back: 'العودة إلى: #', done: 'تم.', failed: 'تعذّر التحميل. حاول مرة أخرى.', notDone: 'تعذّر التنفيذ. حاول مرة أخرى.' },
  en: { show: 'Quick view: #', open: 'Open the record', back: 'Back to: #', done: 'Done.', failed: 'This could not be loaded. Try again.', notDone: 'This did not work. Try again.' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
