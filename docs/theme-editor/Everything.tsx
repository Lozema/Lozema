/** @jsxImportSource react */
/* The page inside the frame of the theme editor: every component of the library once, and each of them works. Whole pages have frames of their own. */
import { directionOf } from '@lozema/core';
import { LozemaProvider, Toasts } from '@lozema/react';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { wordsFor } from '../library/site/content';
import { dates } from '../library/site/dates';
import { sampleOf } from '../library/site/example-of';
import { read, startOf, settingsNow } from '../library/site/trial';
import { usePages } from './pages';

const follow = (change: () => void) => {
  window.addEventListener('hashchange', change);
  return () => window.removeEventListener('hashchange', change);
};
export function Everything() {
  const address = useSyncExternalStore(follow, settingsNow);
  const { language, theme, density } = read(address, startOf('ar'));
  const drawable = usePages('../../pages.json').filter(page => !page.frame && !page.framework);
  const pages = drawable.filter(page => !page.apart);
  const apart = drawable.filter(page => page.apart).map(page => page.title[language]);
  useLayoutEffect(() => {
    Object.assign(document.documentElement, { lang: language, dir: directionOf(language) });
    Object.assign(document.documentElement.dataset, { lzTheme: theme, density });
  }, [language, theme, density]);
  /* Some examples take the focus when they are drawn, such as a list of errors. Here none of them may, or the editor would lose it. */
  const [drawn, setDrawn] = useState('');
  const state = `${language} ${pages.length}`;
  useEffect(() => { const frame = requestAnimationFrame(() => setDrawn(state)); return () => cancelAnimationFrame(frame); }, [state]);
  const t = wordsFor(language, 'usual');
  return (
    <LozemaProvider key={language} language={language} dates={dates}>
      <h1>{t('كل المكونات', 'All components')}</h1>
      <div className="te-samples" inert={drawn !== state}>
        {pages.map(({ name, title, controls }) => {
          const Example = sampleOf(name);
          return <section key={name} className="lz-card" data-sample={name}><h2>{title[language]}</h2><Example t={t} values={Object.fromEntries(controls.flatMap(one => (one.start === undefined ? [] : [[one.name, one.start]])))} /></section>;
        })}
      </div>
      {apart.length ? <p className="lz-muted">{t('مكونات كبيرة تراها وحدها، اخترها من قائمة الصفحات:', 'Large components are seen alone, choose them in the list of pages:')} {apart.join(language === 'ar' ? '، ' : ', ')}</p> : null}
      <Toasts />
    </LozemaProvider>
  );
}
