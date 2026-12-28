import type { Language } from '@lozema/core';

/* The words of a key figure, which charts need too. A page with figures alone does not load those of the charts. */
export const figureWords = {
  ar: { missing: 'لا قيمة', up: 'زيادة', down: 'انخفاض', same: 'بلا تغيير', better: 'أفضل', worse: 'أسوأ', near: 'قريب من الحد', past: 'تجاوز الحد', of: 'من' },
  en: { missing: 'No value', up: 'up', down: 'down', same: 'no change', better: 'better', worse: 'worse', near: 'Near the limit', past: 'Past the limit', of: 'of' },
} satisfies Record<Language, Record<string, string>>;
