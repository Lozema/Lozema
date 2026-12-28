import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: {
    open: 'فتح السجل', moveTo: 'في صف', change: 'تغيير الموعد', sooner: 'أبكر', after: 'أبعد', shorter: 'أقصر', longer: 'أطول', dayEarlier: 'يوم أبكر', dayLater: 'يوم أبعد',
    copy: 'نسخ الموعد', copyDay: 'إلى يوم', copyRow: 'وفي صف', here: 'الموعد هنا أصلًا. اختر يومًا أو صفًا آخر.', noDay: 'اختر يومًا.', done: 'نُسخ إلى # في الصف: %',
  },
  en: {
    open: 'Open the record', moveTo: 'In the row of', change: 'Change the time', sooner: 'Earlier', after: 'Later', shorter: 'Shorter', longer: 'Longer', dayEarlier: 'One day earlier', dayLater: 'One day later',
    copy: 'Copy the event', copyDay: 'To the day', copyRow: 'And the row of', here: 'It is there already. Choose another day or row.', noDay: 'Choose a day.', done: 'Copied to #, in the row of %',
  },
} satisfies Record<Language, Record<string, string>>;
export const useDetailsWords = () => words[useReader().language];
