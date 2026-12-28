import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { month: 'شهر', week: 'أسبوع', day: 'يوم', agenda: 'قائمة', view: 'طريقة العرض', today: 'اليوم', earlier: 'السابق', later: 'التالي', allDay: 'طوال اليوم', fresh: 'موعد جديد', none: 'لا توجد مواعيد', noneText: 'لا شيء في هذه الفترة. اختر فترة أخرى.', more: 'و# أخرى', since: 'من', until: 'إلى', open: 'فتح السجل' },
  en: { month: 'Month', week: 'Week', day: 'Day', agenda: 'List', view: 'View', today: 'Today', earlier: 'Earlier', later: 'Later', allDay: 'All day', fresh: 'New event', none: 'No events', noneText: 'There is nothing in this period. Choose another one.', more: '# more', since: 'From', until: 'To', open: 'Open the record' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

export const eventCount: CountForms = {
  ar: { zero: 'لا مواعيد', one: 'موعد واحد', two: 'موعدان', few: '# مواعيد', many: '# موعدًا', other: '# موعد' },
  en: { one: '# event', other: '# events' },
};
