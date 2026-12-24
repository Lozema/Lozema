/** @jsxImportSource react */
/* The page inside the frame of the playground: one example and nothing else. It has a document of its own, so that the width, the theme and
   the direction are real ones, and what opens over the page stays in the frame. Everything it shows comes from its address. */
import { directionOf, type Language } from '@lozema/core';
import { LozemaProvider, Toasts } from '@lozema/react';
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { wordsFor } from './content';
import { dates } from './dates';
import { force } from './forced';
import type { PartData } from './page-data';
import type { Example } from './samples';
import { changesOf, valuesOf } from './shown';
import { read, startOf } from './trial';
import { Try } from './tried';

export const errorText = (language: Language) => (language === 'ar' ? 'هذه القيمة مستخدمة في سجل آخر' : 'Another record has this value');

const follow = (change: () => void) => {
  window.addEventListener('hashchange', change);
  return () => window.removeEventListener('hashchange', change);
};

export function Stage({ data, example: Drawn }: { data: PartData; example: Example }) {
  const address = useSyncExternalStore(follow, () => location.hash.slice(1));
  const { language, direction, theme, density, state, content, given } = read(address, startOf('ar'));
  const place = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const dir = direction === 'auto' ? directionOf(language) : direction;
    Object.assign(document.documentElement, { lang: language, dir });
    /* The style sheets of the admin framework come in one file for each direction. */
    const sheet = document.querySelector<HTMLLinkElement>('link[data-framework]');
    const file = sheet?.href.replace(/framework-(rtl|ltr)\.css$/, `framework-${dir}.css`);
    if (sheet && file && sheet.href !== file) sheet.href = file;
    Object.assign(document.documentElement.dataset, { lzTheme: theme, density });
  }, [language, direction, theme, density]);
  useEffect(() => {
    if (place.current) force(place.current, state === 'hover' || state === 'focus' || state === 'pressed' ? state : null);
  });
  /* The links of an example lead nowhere, and the address of this page is taken. */
  useEffect(() => {
    const stay = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link || event.defaultPrevented) return;
      event.preventDefault();
      document.getElementById(link.getAttribute('href')!.slice(1))?.scrollIntoView();
    };
    document.addEventListener('click', stay);
    return () => document.removeEventListener('click', stay);
  }, []);
  return (
    <LozemaProvider key={`${language} ${content}`} language={language} dates={dates}>
      <div ref={place} className="site-stage" data-whole={data.frame || undefined}>
        <Try changes={changesOf(data, { given, state, content }, errorText(language))}>
          <Drawn t={wordsFor(language, content)} values={valuesOf(data, given)} />
        </Try>
      </div>
      <Toasts />
    </LozemaProvider>
  );
}
