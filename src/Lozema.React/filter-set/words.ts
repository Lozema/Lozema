import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* What the bar needs. The window and the panel arrive later, and each has its own words. */
const words = {
  ar: { choose: 'اختيار الفلاتر', active: 'الفلاتر المطبقة', none: 'لا توجد فلاتر مطبقة', any: 'الكل', yes: 'نعم', no: 'لا' },
  en: { choose: 'Choose filters', active: 'Active filters', none: 'No active filters', any: 'All', yes: 'Yes', no: 'No' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];
