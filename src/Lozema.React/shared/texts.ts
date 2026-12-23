import type { Language } from '@lozema/core';

/** The words that components bring themselves. `#` stands for the part that changes. Everything else comes from the page. */
export interface Texts {
  more: string;
  options: string;
  actionsFor: string;
  copy: string;
  copied: string;
  copyFailed: string;
}

export const texts: Record<Language, Texts> = {
  ar: {
    more: 'المزيد',
    options: 'خيارات أخرى',
    actionsFor: 'إجراءات #',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyFailed: 'منع المتصفح النسخ. انسخ النص يدويًا.',
  },
  en: {
    more: 'More',
    options: 'More options',
    actionsFor: 'Actions for #',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'The browser blocked copying. Copy the text by hand.',
  },
};
