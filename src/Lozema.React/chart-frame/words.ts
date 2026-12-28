import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { show: 'طريقة العرض', chart: 'رسم', table: 'جدول', fill: 'ملء الشاشة', shrink: 'إنهاء ملء الشاشة', levels: 'المستويات', back: 'العودة إلى: #', at: 'المعروض الآن: #', loading: 'جارٍ التحميل' },
  en: { show: 'Show as', chart: 'Chart', table: 'Table', fill: 'Full screen', shrink: 'End full screen', levels: 'Levels', back: 'Back to: #', at: 'Now shown: #', loading: 'Loading' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
