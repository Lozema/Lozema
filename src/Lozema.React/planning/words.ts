import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

/* `#` stands for a name or a number, `$` for a time and `%` for a row. */
const words = {
  ar: {
    day: 'يوم', week: 'أسبوع', month: 'شهر', works: 'ساعات العمل', copied: 'نُسخ ', view: 'طريقة العرض', today: 'اليوم', earlier: 'السابق', later: 'التالي', noRows: 'لا أحد لجدولته بعد', add: 'موعد جديد: #',
    row: 'الصف',
    moved: '«#»: $، %', undone: 'عاد «#» إلى موعده', time: 'الساعات',
  },
  en: {
    day: 'Day', week: 'Week', month: 'Month', works: 'Hours of work', copied: 'Copied ', view: 'View', today: 'Today', earlier: 'Earlier', later: 'Later', noRows: 'Nobody to plan for yet', add: 'New event: #',
    row: 'Row',
    moved: '“#”: $, %', undone: '“#” is back at its time', time: 'Hours',
  },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

export const eventCount: CountForms = {
  ar: { zero: 'لا مواعيد', one: 'موعد واحد', two: 'موعدان', few: '# مواعيد', many: '# موعدًا', other: '# موعد' },
  en: { one: '# event', other: '# events' },
};
