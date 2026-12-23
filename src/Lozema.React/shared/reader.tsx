/** @jsxImportSource react */
import { defaultLanguage, type Reader } from '@lozema/core';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { texts, type Texts } from './texts';

const ReaderContext = createContext<{ reader: Reader; texts: Texts }>({ reader: { language: defaultLanguage }, texts: texts[defaultLanguage] });

export interface LozemaProviderProps extends Reader {
  /** Own words in place of the built-in ones. */
  texts?: Partial<Texts>;
  children: ReactNode;
}

/** Tells every component below in which language and with which digits the person reads. Without it components speak Arabic. */
export function LozemaProvider({ language, digits = 'latn', texts: own, children }: LozemaProviderProps) {
  const value = useMemo(() => ({ reader: { language, digits }, texts: { ...texts[language], ...own } }), [language, digits, own]);
  return <ReaderContext value={value}>{children}</ReaderContext>;
}

/** Goes to the format functions of @lozema/core. */
export const useReader = (): Reader => useContext(ReaderContext).reader;
export const useTexts = (): Texts => useContext(ReaderContext).texts;
