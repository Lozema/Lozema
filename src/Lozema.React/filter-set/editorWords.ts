import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* The panel of one filter. */
const words = {
  ar: { operator: 'المقارنة', value: 'القيمة', upTo: 'إلى', fill: 'أكمل القيمة.', order: 'النهاية قبل البداية.', apply: 'تطبيق', clear: 'مسح', yes: 'نعم', no: 'لا' },
  en: { operator: 'Comparison', value: 'Value', upTo: 'To', fill: 'Complete the value.', order: 'The end is before the start.', apply: 'Apply', clear: 'Clear', yes: 'Yes', no: 'No' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];
