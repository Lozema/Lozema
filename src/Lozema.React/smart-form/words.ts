import { formatNumber, type Language, type Reader } from '@lozema/core';
import type { FormProblem } from '../description/checks';
import type { Texts } from '../index';

const words = {
  ar: { missing: 'هذا الحقل مطلوب', notDate: 'اكتب تاريخًا صحيحًا', notEmail: 'اكتب بريدًا إلكترونيًا، مثل name@example.com', notUrl: 'اكتب عنوان موقع يبدأ بـ https://', notChoice: 'اختر قيمة من القائمة', notPattern: 'القيمة ليست بالشكل المطلوب', tooShort: 'أقل عدد للأحرف: #', choose: 'اختر' },
  en: { missing: 'This field is required', notDate: 'Enter a valid date', notEmail: 'Enter an email address, such as name@example.com', notUrl: 'Enter a web address that starts with https://', notChoice: 'Choose a value from the list', notPattern: 'The value does not have the expected form', tooShort: 'Fewest characters: #', choose: 'Choose' },
} satisfies Record<Language, Record<string, string>>;
export const wordsOf = (reader: Reader) => words[reader.language];

/** What a person reads about a problem. The fields use the same sentences. */
export const explain = ({ kind, limit }: FormProblem, length: number, texts: Texts, reader: Reader): string => {
  if (kind === 'tooShort') return wordsOf(reader).tooShort.replace('#', formatNumber(limit!, reader));
  if (kind === 'missing' || kind === 'notDate' || kind === 'notEmail' || kind === 'notUrl' || kind === 'notPattern' || kind === 'notChoice') return wordsOf(reader)[kind];
  return texts[kind].replace('#', formatNumber(kind === 'notNumber' ? 12 : kind === 'tooLong' ? length - limit! : limit!, reader));
};
