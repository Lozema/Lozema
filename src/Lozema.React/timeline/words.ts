import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { kind: 'النوع', period: 'الفترة', other: 'أخرى', earlier: 'السابق في الخط الزمني', later: 'التالي في الخط الزمني', none: 'لا شيء هنا بعد', noneText: 'يظهر هنا ما يحدث للسجل.', failed: 'تعذّر تحميل السجل الزمني', failedText: 'لم يصل رد من الخادم. ما اخترته من بحث وتصفية ما زال كما هو.' },
  en: { kind: 'Kind', period: 'Period', other: 'Other', earlier: 'Back along the timeline', later: 'On along the timeline', none: 'Nothing here yet', noneText: 'What happens to the record shows here.', failed: 'The timeline could not be loaded', failedText: 'The server did not answer. Your search and filters are still as you set them.' },
} satisfies Record<Language, Record<string, string>>;

export const entryForms: CountForms = { ar: { zero: 'لا أحداث', one: 'حدث واحد', two: 'حدثان', few: '# أحداث', many: '# حدثًا', other: '# حدث' }, en: { one: '1 event', other: '# events' } };
export const useWords = () => words[useReader().language];
