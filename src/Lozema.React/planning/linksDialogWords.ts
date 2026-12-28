import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* Apart from the other words, so that they come with the dialog. `#` stands for the name of a task. */
const words = {
  ar: {
    linksOf: 'روابط: #', noLinks: 'لا تنتظر هذه المهمة شيئًا.', waitsFor: 'تنتظر المهمة', kind: 'كيف', daysBetween: 'أيام بينهما', daysHint: 'رقم أقل من الصفر يعني تداخلًا.', addLink: 'رابط جديد', removeLink: 'إزالة الرابط مع: #', needTask: 'اختر المهمة.', twice: 'هذا الرابط موجود من قبل.', save: 'حفظ', endToStart: 'تبدأ بعد نهايتها', startToStart: 'تبدأ بعد بدايتها', endToEnd: 'تنتهي بعد نهايتها', startToEnd: 'تنتهي بعد بدايتها',
  },
  en: {
    linksOf: 'Links of: #', noLinks: 'This task waits for nothing.', waitsFor: 'Waits for', kind: 'How', daysBetween: 'Days between', daysHint: 'Less than 0 lets them overlap.', addLink: 'New link', removeLink: 'Remove the link to: #', needTask: 'Choose the task.', twice: 'This link is there already.', save: 'Save', endToStart: 'Starts after it ends', startToStart: 'Starts after it starts', endToEnd: 'Ends after it ends', startToEnd: 'Ends after it starts',
  },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];
