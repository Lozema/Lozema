import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* `#` stands for a number, or for a text and then a number. */
const words = {
  ar: { previous: 'السابق', next: 'التالي', one: '# من #', several: 'من # إلى # من أصل #', cancel: 'إلغاء', cancelling: 'جارٍ الإلغاء', notStopped: 'لم تتوقف الخطوة. حاول مرة أخرى.' },
  en: { previous: 'Previous', next: 'Next', one: '# of #', several: '# to # of #', cancel: 'Cancel', cancelling: 'Cancelling', notStopped: 'The step did not stop. Try again.' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
export const fill = (text: string, ...values: string[]) => values.reduce((all, value) => all.replace('#', () => value), text);
