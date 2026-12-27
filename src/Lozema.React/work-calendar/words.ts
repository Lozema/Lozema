import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { week: 'أسبوع', thisWeek: 'هذا الأسبوع', wholeWeek: 'الأسبوع من # إلى #', legend: 'معاني العلامات', now: 'الآن', notTime: 'اكتب وقتًا مثل #.', between: 'اكتب وقتًا بين # و#.' },
  en: { week: 'Week', thisWeek: 'This week', wholeWeek: 'Week from # to #', legend: 'What the marks mean', now: 'Now', notTime: 'Enter a time such as #.', between: 'Enter a time between # and #.' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
