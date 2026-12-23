/** @jsxImportSource react */
import { isLanguage, startShell } from '@lozema/core';
import { CopyButton, LozemaProvider, PageHeader, Toasts } from '@lozema/react';
import { createRoot } from 'react-dom/client';
import { ThemeEditor } from '../../theme-editor/ThemeEditor';
import { themeNames } from './themes.mjs';
import * as samples from './samples';
import type { Sample } from './samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import './site.css';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../theme-editor/editor.css';

interface PartData {
  name: string;
  title: string;
  use: string;
  group: string;
  from: string;
  code: string;
  tests: { file: string; href: string; names: string[] }[];
}
/* The examples show the same day at every visit. */
const dates = { now: '2026-12-22T12:00:00Z', timeZone: 'Asia/Riyadh' };

function PartPage({ data, language }: { data: PartData; language: 'ar' | 'en' }) {
  const t = (ar: string, en: string) => (language === 'ar' ? ar : en);
  const Example = (samples as unknown as Record<string, Sample>)[data.name];
  if (!Example) throw new Error(`There is no example of ${data.name}`);
  const count = data.tests.reduce((sum, { names }) => sum + names.length, 0);
  return (
    <LozemaProvider language={language} dates={dates}>
      <PageHeader title={data.title} summary={data.use} crumbs={[{ text: t('كل المكونات', 'All components'), href: 'index.html' }]} />
      <section className="lib-part" aria-labelledby="live">
        <h2 id="live">{t('مثال حي', 'Live example')}</h2>
        <div className="site-live"><Example t={t} /></div>
      </section>
      <section className="lib-part" aria-labelledby="code">
        <h2 id="code">{t('الشيفرة', 'Code')} <CopyButton value={data.code} label={t('نسخ الشيفرة', 'Copy the code')} /></h2>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard */}
        <section className="site-code" dir="ltr" tabIndex={0} aria-label={t('شيفرة المثال', 'Code of the example')}><pre><code>{data.code}</code></pre></section>
      </section>
      <section className="lib-part" aria-labelledby="themes">
        <h2 id="themes">{t('في كل مظهر', 'In every theme')}</h2>
        <p className="lz-muted">{t('صور من المثال للمقارنة. جرّب المثال نفسه في الأعلى.', 'Copies of the example to compare. Try the example itself above.')}</p>
        <div className="site-themes">
          {[...Object.entries(themeNames), ['contrast', ['تباين عالٍ', 'High contrast']] as const].map(([id, [ar, en]]) => (
            <figure key={id}>
              <figcaption>{t(ar, en)}</figcaption>
              <div className="lz-scope" data-lz-theme={id} inert><Example t={t} /></div>
            </figure>
          ))}
        </div>
      </section>
      <section className="lib-part" aria-labelledby="tests">
        <h2 id="tests">{t('الاختبارات', 'Tests')}</h2>
        <p className="lz-muted">{t(`يعمل ${count} اختبارًا لهذه المجموعة (${data.group}) مع كل تغيير، بالعربية والإنجليزية. وتُفحص أمثلتها آليًا لسهولة الوصول وتُقارن صورها.`, `${count} tests of this group (${data.group}) run with every change, in Arabic and in English. Their examples are also checked for accessibility, and their pictures are compared.`)}</p>
        {data.tests.map(({ file, href, names }) => (
          <div key={file}>
            <p><a href={href} className="lz-ltr">{file}</a></p>
            <ul lang="en" dir="ltr">{names.map(name => <li key={name}>{name}</li>)}</ul>
          </div>
        ))}
      </section>
      <Toasts />
    </LozemaProvider>
  );
}

const place = document.querySelector<HTMLElement>('[data-part]');
const { lang } = document.documentElement;
const language = isLanguage(lang) ? lang : 'ar';
if (place) createRoot(place).render(<PartPage language={language} data={JSON.parse(place.nextElementSibling?.textContent ?? '') as PartData} />);
const editor = document.querySelector('[data-theme-editor]');
if (editor) createRoot(editor).render(<ThemeEditor language={language} />);
startShell();
