import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { search: 'بحث', loading: 'جارٍ التحميل', choose: 'اختيار', chosen: 'المختار', count: 'عدد المختار: #', all: 'اختيار كل ما في الصفحة', nothing: 'لا توجد نتائج', nothingText: 'جرّب كلمة أخرى.', failed: 'تعذّر تحميل القائمة', again: 'إعادة المحاولة', before: 'الصفحة السابقة', after: 'الصفحة التالية', place: '# إلى # من #', needOne: 'اختر سجلًا أولًا.' },
  en: { search: 'Search', loading: 'Loading', choose: 'Choose', chosen: 'Chosen', count: 'Chosen: #', all: 'Choose all on this page', nothing: 'No results', nothingText: 'Try another word.', failed: 'The list could not be loaded', again: 'Try again', before: 'Previous page', after: 'Next page', place: '# to # of #', needOne: 'Choose a record first.' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];
