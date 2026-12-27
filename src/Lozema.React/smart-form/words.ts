import { formatNumber, type Language, type Reader } from '@lozema/core';
import type { FormProblem } from '../description/checks';
import type { Texts } from '../index';

const words = {
  ar: { missing: 'هذا الحقل مطلوب', notDate: 'اكتب تاريخًا صحيحًا', choose: 'اختر', tooNew: 'هذه الصفحة أقدم من الخادم', reload: 'أعد تحميل الصفحة لتفتح النموذج.' },
  en: { missing: 'This field is required', notDate: 'Enter a valid date', choose: 'Choose', tooNew: 'This page is older than the server', reload: 'Load the page again to open the form.' },
} satisfies Record<Language, Record<string, string>>;
export const wordsOf = (reader: Reader) => words[reader.language];

/** What a person reads about a problem. The fields use the same sentences. */
export const explain = ({ kind, limit }: FormProblem, length: number, texts: Texts, reader: Reader): string => {
  if (kind === 'missing' || kind === 'notDate') return wordsOf(reader)[kind];
  return texts[kind].replace('#', formatNumber(kind === 'notNumber' ? 12 : kind === 'tooLong' ? length - limit! : limit!, reader));
};
