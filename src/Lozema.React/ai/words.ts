import type { IconDrawing, Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: {
    mark: 'كُتب بالذكاء الاصطناعي', checked: 'كُتب بالذكاء الاصطناعي وراجعه شخص', noticeTitle: 'محتوى من الذكاء الاصطناعي', notice: 'قد يخطئ الذكاء الاصطناعي. راجع النص قبل استخدامه.',
    accept: 'أوافق', decline: 'لا أوافق', remember: 'لا تعرض هذا مرة أخرى', details: 'التفاصيل',
    waiting: 'يُجهّز الإجابة', writing: 'يكتب الآن', stopped: 'توقفت الكتابة قبل نهايتها', failed: 'تعذّر الحصول على إجابة', failedText: 'حاول مرة أخرى. ما كتبته أنت لم يتغير.', done: 'الإجابة جاهزة', begun: 'بدأت الكتابة',
    stop: 'إيقاف', again: 'اكتب مرة أخرى', more: 'اقتراحات أخرى', ask: 'اكتب', missing: 'هذا الحقل مطلوب', choose: 'اختر',
    versions: 'نسخ الإجابة', before: 'النسخة السابقة', after: 'النسخة التالية', place: '# من #', replaceTitle: 'كتابة نسخة جديدة؟', replaceText: 'عدّلت هذه النسخة. ستحل النسخة الجديدة محل تعديلك.', keep: 'إبقاء تعديلي',
  },
  en: {
    mark: 'Written by AI', checked: 'Written by AI, checked by a person', noticeTitle: 'Content made by AI', notice: 'AI can be wrong. Check the text before you use it.',
    accept: 'I agree', decline: 'I do not agree', remember: 'Do not show this again', details: 'Details',
    waiting: 'Preparing the answer', writing: 'Writing', stopped: 'Stopped before the end', failed: 'No answer came', failedText: 'Try again. What you wrote yourself has not changed.', done: 'The answer is ready', begun: 'Writing has started',
    stop: 'Stop', again: 'Write again', more: 'More suggestions', ask: 'Write', missing: 'This field is required', choose: 'Choose',
    versions: 'Versions of the answer', before: 'Version before', after: 'Next version', place: '# of #', replaceTitle: 'Write a new version?', replaceText: 'You changed this version. The new one takes the place of your changes.', keep: 'Keep my changes',
  },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

/** Two stars. Only for what AI made or makes. */
export const AI: IconDrawing = { name: 'ai', path: 'M10 5l1.700 4.800 4.800 1.700 -4.800 1.700 -1.700 4.800 -1.700 -4.800 -4.800 -1.700 4.800 -1.700zM18 3v4M16 5h4' };
export const STOP: IconDrawing = { name: 'halt', path: 'M6 6h12v12h-12z' };
