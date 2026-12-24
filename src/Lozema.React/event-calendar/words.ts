import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { month: 'شهر', week: 'أسبوع', day: 'يوم', agenda: 'قائمة', view: 'طريقة العرض', today: 'اليوم', earlier: 'السابق', later: 'التالي', allDay: 'طوال اليوم', none: 'لا توجد مواعيد', noneText: 'لا شيء في هذه الفترة. اختر فترة أخرى.', more: 'و# أخرى', since: 'من', until: 'إلى', open: 'فتح السجل', hours: 'ساعات اليوم', dayOff: 'يوم عطلة', add: 'إضافة في #', moves: 'Alt مع الأسهم ينقل، وShift معهما يغيّر النهاية. Enter يثبّت وEscape يعيد.', kept: 'ثُبّت المكان الجديد', back: 'عاد إلى مكانه' },
  en: { month: 'Month', week: 'Week', day: 'Day', agenda: 'List', view: 'View', today: 'Today', earlier: 'Earlier', later: 'Later', allDay: 'All day', none: 'No events', noneText: 'There is nothing in this period. Choose another one.', more: '# more', since: 'From', until: 'To', open: 'Open the record', hours: 'Hours of the day', dayOff: 'Day off', add: 'Add on #', moves: 'Alt with an arrow moves it, with Shift as well it changes the end. Enter keeps the place and Escape takes it back.', kept: 'The new place is kept', back: 'Back at its place' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

export const eventCount: CountForms = {
  ar: { zero: 'لا مواعيد', one: 'موعد واحد', two: 'موعدان', few: '# مواعيد', many: '# موعدًا', other: '# موعد' },
  en: { one: '# event', other: '# events' },
};
