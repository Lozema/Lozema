/* The words of an example, made long or mixed, to see what a component does with them. */
import type { Trial } from './trial';

export type Words = (ar: string, en: string) => string;
const more = {
  long: { ar: 'باسم أطول من المعتاد بكثير', en: 'with a much longer name than usual' },
  mixed: { ar: 'ABC (2026) – 12 kg', en: 'شركة النور (2026) – 12 كجم' },
};

export const wordsFor = (language: 'ar' | 'en', content: Trial['content']): Words => (ar, en) => {
  const text = language === 'ar' ? ar : en;
  /* The name of a language is not a word on the page. */
  if ((content !== 'long' && content !== 'mixed') || (ar === 'ar' && en === 'en')) return text;
  return `${text} ${more[content][language]}`;
};
