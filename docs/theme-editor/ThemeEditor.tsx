/** @jsxImportSource react */
import { formatNumber, highContrast, themes } from '@lozema/core';
import { Badge, Button, Callout, CopyButton, Field, Icon, IconButton, LozemaProvider, PageHeader, Select, Switch, Tabs, TextInput, Toasts } from '@lozema/react';
import { Accordion } from '@lozema/react/content';
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { colorPairs, halyRedPairs } from '../../tests/tokens/color-pairs';
import { groups as componentGroups } from '../library/site/catalog.mjs';
import * as samples from '../library/site/samples';
import type { Sample } from '../library/site/samples';
import { measure, reader, type Measured } from './contrast';
import { placesInArabic } from './places';
import { colorOf, cssOf, jsonOf, keepDraft, keptDraft, lockedThemes, nameProblem, newDraft, tokenGroups, type Draft, type GroupId } from './theme';

type Words = (ar: string, en: string) => string;
const dates = { now: '2026-12-22T12:00:00Z', timeZone: 'Asia/Riyadh' };

const groupNames: Record<GroupId, [string, string]> = {
  text: ['النصوص والأيقونات', 'Text and icons'],
  surface: ['الخلفيات', 'Surfaces'],
  border: ['الحدود والتركيز', 'Borders and focus'],
  action: ['الأزرار والاختيار', 'Buttons and choices'],
  header: ['الشريط العلوي', 'Header'],
  nav: ['القائمة الجانبية', 'Side menu'],
  table: ['الجداول والتبويبات', 'Tables and tabs'],
  status: ['الحالات والرسائل', 'Status and messages'],
  chart: ['الأرقام والرسوم', 'Figures and charts'],
};

/** Every component of the library once, so that a color is judged where it is used. */
const Preview = memo(function Preview({ t }: { t: Words }) {
  return (
    <>
      <div className="te-frame" inert>
        <div className="lz-top"><span className="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn"><Icon name="home" /></span><strong>{t('الشريط العلوي', 'Header')}</strong><span className="lz-btn lz-search-btn"><Icon name="search" /><span>{t('بحث', 'Search')}</span></span><span className="lz-top-end"><span className="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn"><Icon name="globe" /></span></span></div>
        <div className="lz-nav"><h2>{t('القائمة الجانبية', 'Side menu')}</h2><a href="#main" aria-current="page"><Icon name="home" /><span>{t('الصفحة الحالية', 'Current page')}</span></a><a href="#main"><Icon name="file" /><span>{t('صفحة أخرى', 'Another page')}</span></a></div>
      </div>
      {componentGroups.filter(group => group.id !== 'frame').map(group => (
        <section key={group.id} aria-label={t(group.ar, group.en)}>
          <h3>{t(group.ar, group.en)}</h3>
          <div className="te-samples">
            {group.parts.map(part => {
              const Example = (samples as unknown as Record<string, Sample>)[part.name]!;
              return <div key={part.name} data-sample={part.name} inert><p className="lz-small lz-muted">{t(part.ar, part.en)}</p><Example t={t} /></div>;
            })}
          </div>
        </section>
      ))}
    </>
  );
});

interface TokenProps {
  t: Words;
  name: string;
  /** What the browser shows, as #rrggbb. */
  shown: string;
  /** As written: a see-through color keeps its last part. */
  written: string;
  isChanged: boolean;
  weak: readonly Measured[];
  onChange: (color: string | null) => void;
}
function TokenRow({ t, name, shown, written, isChanged, weak, onChange }: TokenProps) {
  const [typed, setTyped] = useState<string | null>(null);
  const isWrong = typed !== null && colorOf(typed) === null;
  return (
    <div className="te-token" data-token={name}>
      <input type="color" value={shown} aria-label={t(`اختر لون ${name}`, `Choose the color of ${name}`)} onChange={event => { setTyped(null); onChange(event.target.value); }} />
      <Field label={<code className="lz-ltr">{name}</code>} error={isWrong ? t('اكتب لونًا مثل ‎#138296 أو ‎rgb(19 130 150).', 'Write a color such as #138296 or rgb(19 130 150).') : undefined} hint={weak.length ? t(`صعب القراءة مع: ${weak.map(pair => (pair.mark === name ? pair.surface : pair.mark)).join('، ')}`, `Hard to read with: ${weak.map(pair => (pair.mark === name ? pair.surface : pair.mark)).join(', ')}`) : undefined}>
        <TextInput
          dir="ltr"
          value={typed ?? written}
          onChange={text => {
            setTyped(text);
            const color = colorOf(text);
            if (color) onChange(color);
          }}
          onBlur={() => { if (!isWrong) setTyped(null); }}
        />
      </Field>
      {isChanged ? <IconButton icon="refresh" label={t(`أعد لون ${name}`, `Undo the color of ${name}`)} onClick={() => { setTyped(null); onChange(null); }} /> : null}
    </div>
  );
}

const save = (name: string, type: string, text: string) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

interface Look {
  groups: Record<GroupId, string[]>;
  shown: Record<string, string>;
  written: Record<string, string>;
  pairs: Measured[];
}

function Editor({ t, language }: { t: Words; language: 'ar' | 'en' }) {
  const [draft, setDraft] = useState<Draft>(keptDraft);
  const [look, setLook] = useState<Look | null>(null);
  const [tab, setTab] = useState('preview');
  const [onlyWeak, setOnlyWeak] = useState(true);
  const scope = useRef<HTMLDivElement>(null);

  /* The preview wears the theme it started from, with the changed colors over it. A color that others point at changes them too. */
  useLayoutEffect(() => {
    const place = scope.current!;
    const changed = Object.entries(draft.changes);
    for (const [name, color] of changed) place.style.setProperty(`--lozema-${name}`, color);
    const groups = tokenGroups(place, draft.base);
    const read = reader(place);
    const names = Object.values(groups).flat();
    const next: Look = { groups, shown: Object.fromEntries(names.map(name => [name, read.hex(name)])), written: Object.fromEntries(names.map(name => [name, colorOf(read.text(name)) ?? ''])), pairs: measure(place, draft.base === 'haly-red' ? [...colorPairs, ...halyRedPairs] : colorPairs) };
    read.done();
    setLook(next);
    return () => { for (const [name] of changed) place.style.removeProperty(`--lozema-${name}`); };
  }, [draft]);
  useEffect(() => keepDraft(draft), [draft]);

  const change = (name: string, color: string | null) => setDraft(now => {
    const { [name]: _, ...others } = now.changes;
    return { ...now, changes: color ? { ...others, [name]: color } : others };
  });
  const problem = nameProblem(draft.id);
  const number = (value: number, decimals = 0) => <bdi className="lz-num">{formatNumber(value, { language }, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</bdi>;
  const weak = look?.pairs.filter(pair => pair.weak && pair.required) ?? [];
  const listed = look?.pairs.filter(pair => !onlyWeak || pair.weak) ?? [];
  const css = problem ? '' : cssOf(draft);
  const count = Object.keys(draft.changes).length;
  const place = (where: string) => (language === 'ar' ? placesInArabic[where] ?? where : where);

  return (
    <>
      <PageHeader
        title={t('محرر المظهر', 'Theme editor')}
        summary={t('ابدأ من نسخة من مظهر، وغيّر ألوانها، وشاهد كل المكونات بها، ثم نزّل الملف.', 'Start from a copy of a theme, change its colors, see every component in them, and download the file.')}
        crumbs={[{ text: t('كل المكونات', 'All components'), href: 'index.html' }]}
      />
      <div className="te-page">
        <section className="te-side" aria-label={t('الألوان', 'Colors')}>
          <Field label={t('ابدأ من', 'Start from')} hint={lockedThemes.includes(draft.base) ? t('هذا المظهر مقفل ولا يتغير. تعمل هنا على نسخة منه.', 'This theme is locked and does not change. You work on a copy of it.') : t('مظاهر لوزيما لا تتغير. تعمل هنا على نسخة.', 'The themes of Lozema do not change. You work on a copy.')}>
            <Select value={draft.base} onChange={base => { if (base) setDraft(now => ({ ...now, base })); }} items={[...themes.map(({ id, name }) => ({ value: id as string, text: lockedThemes.includes(id) ? t(`${name.ar} (مقفل)`, `${name.en} (locked)`) : t(name.ar, name.en) })), { value: highContrast as string, text: t('تباين عالٍ (مقفل)', 'High contrast (locked)') }]} />
          </Field>
          <Field label={t('اسم المظهر الجديد في الشيفرة', 'Name of the new theme in the code')} error={problem === 'taken' ? t('هذا اسم مظهر من لوزيما. اختر اسمًا آخر.', 'A theme of Lozema has this name. Choose another one.') : problem ? t('اكتب حروفًا إنجليزية صغيرة وأرقامًا وشرطات، وابدأ بحرف.', 'Write small letters, digits and hyphens, and start with a letter.') : undefined}>
            <TextInput dir="ltr" value={draft.id} onChange={id => setDraft(now => ({ ...now, id }))} />
          </Field>
          <p>{t('ألوان غيّرتها:', 'Colors you changed:')} {number(count)} {count ? <Button size="sm" onClick={() => setDraft(now => ({ ...newDraft, base: now.base, id: now.id }))}>{t('أعد كل الألوان', 'Undo all changes')}</Button> : null}</p>
          {look ? (
            <Accordion level={2} items={(Object.entries(look.groups) as [GroupId, string[]][]).map(([id, names]) => ({
              id,
              title: t(...groupNames[id]),
              content: names.map(name => <TokenRow key={`${draft.base} ${name}`} t={t} name={name} shown={look.shown[name]!} written={look.written[name]!} isChanged={name in draft.changes} weak={weak.filter(pair => pair.mark === name || pair.surface === name)} onChange={color => change(name, color)} />),
            }))} />
          ) : null}
        </section>
        <div className="te-main">
          <output className="te-result">
            {weak.length
              ? <Callout tone="warning" title={t(`ألوان صعبة القراءة: ${weak.length}`, `Pairs that are hard to read: ${weak.length}`)}>{t('التفاصيل في تبويب التباين.', 'See the Contrast tab for details.')}</Callout>
              : <Callout tone="success" title={t('كل الألوان سهلة القراءة.', 'All colors are easy to read.')} />}
          </output>
          <Tabs
            label={t('أجزاء المحرر', 'Parts of the editor')}
            selected={tab}
            onSelect={setTab}
            items={[
              { id: 'preview', label: t('المكونات', 'Components'), content: null },
              { id: 'contrast', label: t('التباين', 'Contrast'), content: (
                <>
                  <Switch label={t('الألوان صعبة القراءة فقط', 'Only pairs that are hard to read')} checked={onlyWeak} onChange={setOnlyWeak} />
                  {listed.length ? (
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard
                    <section className="te-pairs" tabIndex={0} aria-label={t('تباين الألوان', 'Contrast of the colors')}>
                      <table>
                        <thead><tr><th scope="col">{t('اللون', 'Color')}</th><th scope="col">{t('على', 'On')}</th><th scope="col">{t('مكانه', 'Where')}</th><th scope="col">{t('التباين', 'Contrast')}</th><th scope="col">{t('المطلوب', 'Needed')}</th><th scope="col">{t('النتيجة', 'Result')}</th></tr></thead>
                        <tbody>{listed.map(pair => (
                          <tr key={`${pair.mark} ${pair.surface} ${pair.where}`}>
                            <th scope="row"><code className="lz-ltr">{pair.mark}</code></th>
                            <td><code className="lz-ltr">{pair.surface}</code></td>
                            <td>{place(pair.where)}</td>
                            {/* Rounded down, so that a pair just under the limit does not look as if it reached it. */}
                            <td>{number(Math.floor(pair.ratio * 100) / 100, 2)}</td>
                            <td>{number(pair.least, 1)}</td>
                            <td>{!pair.weak ? <Badge tone="success">{t('سهل القراءة', 'Easy to read')}</Badge> : pair.required ? <Badge tone="danger">{t('صعب القراءة', 'Hard to read')}</Badge> : <Badge tone="neutral">{t('غير مطلوب', 'Not required')}</Badge>}</td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </section>
                  ) : <p>{t('لا توجد ألوان صعبة القراءة.', 'No pair is hard to read.')}</p>}
                </>
              ) },
              { id: 'export', label: t('التصدير', 'Export'), content: problem ? <Callout tone="danger" title={t('صحّح اسم المظهر أولًا.', 'Correct the name of the theme first.')} /> : (
                <>
                  <p>{t('أضف الملف بعد', 'Load the file after')} <code className="lz-ltr">lozema-core.css</code>{t('، واكتب ', ', and write ')}<code className="lz-ltr">{`data-lz-theme="${draft.id}"`}</code>{t(' على عنصر html.', ' on the html element.')}</p>
                  <div className="lz-row">
                    <Button variant="main" onClick={() => save(`${draft.id}.css`, 'text/css', css)}>{t('نزّل CSS', 'Download CSS')}</Button>
                    <Button onClick={() => save(`${draft.id}.json`, 'application/json', jsonOf(draft, look?.written ?? {}))}>{t('نزّل JSON', 'Download JSON')}</Button>
                    <CopyButton value={css} label={t('نسخ CSS', 'Copy the CSS')} />
                  </div>
                  {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard */}
                  <section className="site-code" dir="ltr" tabIndex={0} aria-label="CSS"><pre><code>{css}</code></pre></section>
                </>
              ) },
            ]}
          />
          <div ref={scope} className="lz-scope te-preview" data-lz-theme={draft.base} hidden={tab !== 'preview'}><Preview t={t} /></div>
        </div>
      </div>
    </>
  );
}

const inArabic: Words = ar => ar;
const inEnglish: Words = (_, en) => en;
export function ThemeEditor({ language }: { language: 'ar' | 'en' }) {
  return (
    <LozemaProvider language={language} dates={dates}>
      <Editor t={language === 'ar' ? inArabic : inEnglish} language={language} />
      <Toasts />
    </LozemaProvider>
  );
}
