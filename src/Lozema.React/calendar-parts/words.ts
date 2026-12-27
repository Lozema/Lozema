import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { earlier: 'أيام سابقة', later: 'أيام تالية', none: 'لا مواعيد في هذا اليوم', allDay: 'طوال اليوم', legend: 'معاني العلامات', goesOn: 'مستمر' },
  en: { earlier: 'Earlier days', later: 'Later days', none: 'No events on this day', allDay: 'All day', legend: 'What the marks mean', goesOn: 'Goes on' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

export const eventCount: CountForms = {
  ar: { zero: 'لا مواعيد', one: 'موعد واحد', two: 'موعدان', few: '# مواعيد', many: '# موعدًا', other: '# موعد' },
  en: { one: '# event', other: '# events' },
};
