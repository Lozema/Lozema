import type { Language } from '@lozema/core';
import { useReader } from '../index';
import type { GanttLinkKind } from './links';

/* `#` and `$` stand for names or numbers. */
const words = {
  ar: {
    undone: 'عاد «#» إلى موعده', days: 'أيام', weeks: 'أسابيع', months: 'أشهر', scale: 'المقياس', task: 'المهمة', dates: 'المدة', noTasks: 'لا مهام بعد',
    menu: 'تغيير: #', dayEarlier: 'يوم أبكر', dayLater: 'يوم أبعد', dayLonger: 'أطول بيوم', dayShorter: 'أقصر بيوم', links: 'الروابط', apart: 'الفاصل: #', overlap: 'التداخل: #',
    without: 'بلا عمل: #', linked: 'تغيّرت روابط «#»', circle: 'لا تنتظر «#» «$»، لأن «$» تنتظرها من قبل', close: 'طي: #', show: 'إظهار ما تحت: #', milestone: 'حدث بارز',
  },
  en: {
    undone: '“#” is back at its time', days: 'Days', weeks: 'Weeks', months: 'Months', scale: 'Scale', task: 'Task', dates: 'Dates', noTasks: 'No tasks yet',
    menu: 'Change: #', dayEarlier: 'One day earlier', dayLater: 'One day later', dayLonger: 'One day longer', dayShorter: 'One day shorter', links: 'Links', apart: '# apart', overlap: 'overlap of #',
    without: 'without work: #', linked: 'The links of “#” were changed', circle: '“#” cannot wait for “$”, which waits for it already', close: 'Close: #', show: 'Show what is below: #', milestone: 'Milestone',
  },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

/** What a link says about the task that waits: when its dates keep it, and when they do not. */
export const linkWords = {
  ar: { endToStart: ['بعد: #', 'يبدأ قبل أن ينتهي: #'], startToStart: ['بعد بداية: #', 'يبدأ قبل أن يبدأ: #'], endToEnd: ['ينتهي بعد نهاية: #', 'ينتهي قبل أن ينتهي: #'], startToEnd: ['ينتهي بعد بداية: #', 'ينتهي قبل أن يبدأ: #'] },
  en: { endToStart: ['After: #', 'Starts before the end of: #'], startToStart: ['After the start of: #', 'Starts before the start of: #'], endToEnd: ['Ends after the end of: #', 'Ends before the end of: #'], startToEnd: ['Ends after the start of: #', 'Ends before the start of: #'] },
} satisfies Record<Language, Record<GanttLinkKind, readonly [kept: string, broken: string]>>;
