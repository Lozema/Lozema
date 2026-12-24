/** @jsxImportSource react */
import { isLanguage, startShell } from '@lozema/core';
import { Badge, CopyButton, LozemaProvider, PageHeader, Toasts } from '@lozema/react';
import { createRoot } from 'react-dom/client';
import { ThemeEditor } from '../../theme-editor/ThemeEditor';
import { dates } from './dates';
import { Looks, looksOf } from './Looks';
import type { PartData } from './page-data';
import { Playground } from './Playground';
import { Properties } from './Properties';
import * as plays from './play';
import * as samples from './samples';
import type { Sample } from './samples';
import { Stage } from './Stage';
import { themeNames } from './themes.mjs';
import { watch } from './tried';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import './site.css';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../theme-editor/editor.css';

/** The one that the playground changes: one component, not several beside each other. */
const exampleOf = (name: string): Sample => {
  const found = (plays as Record<string, Sample>)[name] ?? (samples as unknown as Record<string, Sample>)[name];
  if (!found) throw new Error(`There is no example of ${name}`);
  return found;
};

function PartPage({ data, language }: { data: PartData; language: 'ar' | 'en' }) {
  const t = (ar: string, en: string) => (language === 'ar' ? ar : en);
  const Example = (samples as unknown as Record<string, Sample>)[data.name];
  if (!Example) throw new Error(`There is no example of ${data.name}`);
  const looks = looksOf(data, t);
  const count = data.tests.reduce((sum, { names }) => sum + names.length, 0);
  return (
    <LozemaProvider language={language} dates={dates}>
      <PageHeader title={data.title} status={<Badge>{t('تجريبي', 'Preview')} <bdi className="lz-num lz-ltr">{data.version}</bdi></Badge>} summary={data.use} crumbs={[{ text: t('كل المكونات', 'All components'), href: 'index.html' }]} />
      <section className="lib-part" aria-labelledby="live">
        <h2 id="live">{t('مثال حي', 'Live example')}</h2>
        <div className="site-live"><Example t={t} /></div>
      </section>
      {looks.length ? (
        <section className="lib-part" aria-labelledby="looks">
          <h2 id="looks">{t('الأشكال والحالات', 'Variants and states')}</h2>
          <Looks all={looks} data={data} example={exampleOf(data.name)} language={language} />
        </section>
      ) : null}
      <section className="lib-part" aria-labelledby="try">
        <h2 id="try">{t('جرّبه بنفسك', 'Try it')}</h2>
        <Playground data={data} language={language} t={t} />
      </section>
      {/* When the playground starts with this very example, its code stands there already. */}
      {data.play.tag && data.play.code === data.code ? null : (
        <section className="lib-part" aria-labelledby="code">
          <h2 id="code">{t('الشيفرة', 'Code')} <CopyButton value={data.code} label={t('نسخ الشيفرة', 'Copy the code')} /></h2>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard */}
          <section className="site-code" dir="ltr" tabIndex={0} aria-label={t('شيفرة المثال', 'Code of the example')}><pre><code>{data.code}</code></pre></section>
        </section>
      )}
      {data.play.tag ? (
        <section className="lib-part" aria-labelledby="properties">
          <h2 id="properties">{t('الخصائص والأحداث', 'Properties and events')}</h2>
          <Properties data={data} t={t} />
        </section>
      ) : null}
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

const dataOf = (place: Element) => {
  const data = JSON.parse(place.nextElementSibling?.textContent ?? '') as PartData;
  watch(data.name);
  return data;
};
const { lang } = document.documentElement;
const language = isLanguage(lang) ? lang : 'ar';
const place = document.querySelector('[data-part]');
if (place) createRoot(place).render(<PartPage language={language} data={dataOf(place)} />);
const stage = document.querySelector('[data-stage]');
if (stage) {
  const data = dataOf(stage);
  createRoot(stage).render(<Stage data={data} example={exampleOf(data.name)} />);
}
const editor = document.querySelector('[data-theme-editor]');
if (editor) createRoot(editor).render(<ThemeEditor language={language} />);
if (!stage) startShell();
