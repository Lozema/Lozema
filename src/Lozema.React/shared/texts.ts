import type { Language } from '@lozema/core';

/** The words that components bring themselves. `#` stands for the part that changes. Everything else comes from the page. */
export interface Texts {
  more: string;
  options: string;
  actionsFor: string;
  copy: string;
  copied: string;
  copyFailed: string;
  yes: string;
  no: string;
  empty: string;
  removed: string;
  onlySpaces: string;
  from: string;
  to: string;
}

export const texts: Record<Language, Texts> = {
  ar: {
    more: 'المزيد',
    options: 'خيارات أخرى',
    actionsFor: 'إجراءات #',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyFailed: 'منع المتصفح النسخ. انسخ النص يدويًا.',
    yes: 'نعم',
    no: 'لا',
    empty: 'فارغ',
    removed: 'محذوف',
    onlySpaces: 'مسافات فقط',
    from: 'من',
    to: 'إلى',
  },
  en: {
    more: 'More',
    options: 'More options',
    actionsFor: 'Actions for #',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'The browser blocked copying. Copy the text by hand.',
    yes: 'Yes',
    no: 'No',
    empty: 'Empty',
    removed: 'Removed',
    onlySpaces: 'Only spaces',
    from: 'From',
    to: 'to',
  },
};
