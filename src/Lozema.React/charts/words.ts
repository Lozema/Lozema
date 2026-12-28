import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* The charts bring their words along, so that pages without a chart do not load them. */
const words = {
  ar: { read: 'قراءة القيم', table: 'عرض البيانات في جدول', note: 'ملاحظة', oldest: 'الأقدم', latest: 'الأحدث', none: 'لا توجد بيانات', series: 'السلاسل', last: 'لا يمكن إخفاء آخر سلسلة', leftward: 'الزمن من اليمين إلى اليسار', rightward: 'الزمن من اليسار إلى اليمين' },
  en: { read: 'Read the values', table: 'Show data as a table', note: 'Note', oldest: 'Oldest', latest: 'Latest', none: 'No data', series: 'Series', last: 'The last series cannot be hidden', leftward: 'Time runs from right to left', rightward: 'Time runs from left to right' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
