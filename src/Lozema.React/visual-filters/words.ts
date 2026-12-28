import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { look: 'شكل الفلاتر', charts: 'رسوم', fields: 'حقول', failed: 'تعذّر تحميل الأرقام', again: 'حاول مرة أخرى' },
  en: { look: 'Look of the filters', charts: 'Charts', fields: 'Fields', failed: 'The numbers could not be loaded', again: 'Try again' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
