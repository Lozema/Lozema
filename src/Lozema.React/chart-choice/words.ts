import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { chosen: '، المختار', none: 'اضغط قيمة في الرسم لاختيارها', is: '، مختار', drop: 'ألغ اختيار #', clear: 'ألغ الكل', dropped: 'أُلغي اختيار #', cleared: 'أُلغي الاختيار كله' },
  en: { chosen: ', chosen', none: 'Press a value in the chart to choose it', is: ', chosen', drop: 'Let go of #', clear: 'Clear all', dropped: '# is no longer chosen', cleared: 'Nothing is chosen any more' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
