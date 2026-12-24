/** @jsxImportSource react */
import type { Language } from '@lozema/core';
import { Button, Callout, CopyButton, Field, NumberInput, Select, Switch, TextInput } from '@lozema/react';
import { useEffect, useRef, useState } from 'react';
import type { PartData, Property } from './page-data';
import { canBeEmpty, codeWith, controlsOf, statesOf, valueInCode } from './shown';
import { themeNames } from './themes.mjs';
import { contents, densities, read, startOf, states, themeIds, widths, write, type Trial } from './trial';

type Words = (ar: string, en: string) => string;

/** One property: a switch, a list or a field, as its type asks for. */
function Control({ property, data, given, onChange, t }: { property: Property; data: PartData; given: Trial['given']; onChange: (value: string | number | boolean | undefined) => void; t: Words }) {
  const { name, kind, values = [] } = property;
  const inCode = valueInCode(data, name);
  const value = given[name] ?? inCode;
  const label = <code className="lz-ltr">{name}</code>;
  /* Back to what the example says: the property is no longer written. */
  const choose = (next: string | number | boolean | undefined) => onChange(next === inCode ? undefined : next);
  if (kind === 'boolean') return <Switch label={label} checked={value === undefined ? property.initial === 'true' : value === true} onChange={next => choose(next || inCode !== undefined || property.initial === 'true' ? next : undefined)} />;
  if (kind === 'choice') {
    const items = values.map(one => ({ value: String(one), text: String(one) }));
    return (
      <Field label={label}>
        <Select items={items} value={value === undefined ? null : String(value)} placeholder={property.initial?.replaceAll("'", '') ?? t('بدون', 'None')} onChange={next => choose(values.find(one => String(one) === next))} />
      </Field>
    );
  }
  if (kind === 'number') return <Field label={label}><NumberInput value={typeof value === 'number' ? value : null} onChange={(next, problem) => { if (!problem) choose(next ?? undefined); }} /></Field>;
  return <Field label={label}><TextInput value={value === undefined ? '' : String(value)} onChange={next => choose(next === '' && inCode === undefined ? undefined : next)} /></Field>;
}

/** Gives the frame new settings without a new step in the history of the browser. */
const tell = (frame: HTMLIFrameElement | null, settings: string) => {
  const inside = frame?.contentWindow?.location;
  if (!inside || inside.href === 'about:blank' || inside.hash === settings) return;
  inside.replace(new URL(settings, inside.href));
};

export function Playground({ data, language, t }: { data: PartData; language: Language; t: Words }) {
  const start = startOf(language);
  const [trial, setTrial] = useState(() => read(location.hash.slice(1), start));
  const [height, setHeight] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const words = write(trial, start);
  /* The frame gets every setting in words of its own: its start is always the Arabic one. */
  const settings = `#${write(trial, startOf('ar')) || 'usual'}`;
  const address = `stage/${data.name}.html${settings}`;
  const [first] = useState(address);

  useEffect(() => {
    /* The hash of the page is also used by its links to sections; an address without settings is left alone. */
    if (words || location.hash.includes('=')) history.replaceState(history.state, '', words ? `#${words}` : location.pathname + location.search);
    /* Before the frame has loaded, its own address says the same. */
    tell(frame.current, settings);
  }, [settings, words]);

  const measure = () => {
    const body = frame.current?.contentDocument?.body;
    if (!body) return;
    /* What was chosen while the frame was loading. */
    tell(frame.current, settings);
    const observer = new ResizeObserver(() => setHeight(Math.ceil(body.getBoundingClientRect().height)));
    observer.observe(body);
  };

  const change = (part: Partial<Trial>) => setTrial(now => ({ ...now, ...part }));
  const give = (name: string, value: string | number | boolean | undefined) =>
    setTrial(now => {
      const { [name]: _, ...rest } = now.given;
      return { ...now, given: value === undefined ? rest : { ...rest, [name]: value } };
    });
  const known = statesOf(data);
  const stateNames: Record<Trial['state'], string> = { normal: t('عادية', 'Normal'), hover: t('المؤشر فوقه', 'Pointer over it'), focus: t('لوحة المفاتيح عنده', 'Keyboard focus'), pressed: t('أثناء الضغط', 'While pressed'), disabled: t('معطّل', 'Disabled'), busy: t('مشغول', 'Busy'), readOnly: t('للقراءة فقط', 'Read only'), error: t('فيه خطأ', 'With an error') };
  const densityNames = { regular: t('عادية', 'Regular'), compact: t('مضغوطة', 'Compact'), touch: t('للمس', 'Touch') };
  const contentNames = { usual: t('معتاد', 'Usual'), short: t('قصير', 'Short'), extreme: t('طويل جدًا', 'Extreme'), arabic: t('عربي فقط', 'Arabic only'), english: t('إنجليزي فقط', 'English only'), numbers: t('أرقام', 'Numbers'), long: t('طويل', 'Long'), mixed: t('عربي مع لاتيني', 'Arabic with Latin'), empty: t('فارغ', 'Empty') };
  const list = <Value extends string>(label: string, value: Value, all: readonly Value[], textOf: (one: Value) => string, onChange: (value: Value) => void) => (
    <Field label={label}>
      <Select items={all.map(one => ({ value: one, text: textOf(one) }))} value={value} onChange={next => { if (next) onChange(next); }} />
    </Field>
  );
  const controls = controlsOf(data);
  const [switches, others] = [controls.filter(one => one.kind === 'boolean'), controls.filter(one => one.kind !== 'boolean')];
  const code = codeWith(data.play, trial);

  return (
    <>
      <div className="site-controls">
        {list(t('اللغة والاتجاه', 'Language and direction'), trial.language, ['ar', 'en'], one => (one === 'ar' ? 'العربية' : 'English'), value => change({ language: value }))}
        {list(t('المظهر', 'Theme'), trial.theme, themeIds, one => (one === 'contrast' ? t('تباين عالٍ', 'High contrast') : t(...(themeNames as Record<string, [string, string]>)[one]!)), value => change({ theme: value }))}
        {list(t('الكثافة', 'Density'), trial.density, densities, one => densityNames[one], value => change({ density: value }))}
        {list(t('عرض الشاشة', 'Width of the screen'), trial.width, widths, one => (one === 'full' ? t('كامل', 'Full') : `${one}px`), value => change({ width: value }))}
        {list(t('الحالة', 'State'), trial.state, states.filter(one => !(one in known) || known[one as keyof typeof known]), one => stateNames[one], value => change({ state: value }))}
        {list(t('المحتوى', 'Content'), trial.content, contents.filter(one => one !== 'empty' || canBeEmpty(data)), one => contentNames[one], value => change({ content: value }))}
      </div>
      {controls.length ? (
        <fieldset className="site-properties">
          <legend>{t('الخصائص', 'Properties')}</legend>
          {others.length ? <div className="site-controls">{others.map(one => <Control key={one.name} property={one} data={data} given={trial.given} onChange={value => give(one.name, value)} t={t} />)}</div> : null}
          {switches.length ? <div className="lib-row">{switches.map(one => <Control key={one.name} property={one} data={data} given={trial.given} onChange={value => give(one.name, value)} t={t} />)}</div> : null}
        </fieldset>
      ) : null}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard */}
      <section className="site-frame" tabIndex={trial.width === 'full' ? undefined : 0} aria-label={t('المكوّن', 'The component')}>
        {/* oxlint-disable-next-line react/iframe-missing-sandbox -- the frame shows a page of this site, whose height this page has to read */}
        <iframe ref={frame} src={first} title={t(`تجربة ${data.title}`, `Try ${data.title}`)} width={trial.width === 'full' ? undefined : trial.width} height={Math.max(height, data.frame ? 640 : data.tall ? 420 : 0)} onLoad={measure} />
      </section>
      <div className="lib-row site-after">
        <Button icon="refresh" onClick={() => setTrial(start)} disabled={words === ''}>{t('إعادة الضبط', 'Reset')}</Button>
        <CopyButton value={new URL(words ? `#${words}` : location.pathname, location.href).href} label={t('نسخ رابط هذه التجربة', 'Copy a link to this trial')} />
        <a href={address} target="_blank" rel="noreferrer">{t('فتح وحده في نافذة جديدة', 'Open alone in a new window')}</a>
      </div>
      {trial.content === 'empty' ? <Callout title={t('القوائم في المثال فارغة الآن.', 'The lists of the example are empty now.')} /> : null}
      {data.play.tag ? (
        <>
          <h3>{t('الشيفرة بهذه الخصائص', 'The code with these properties')} <CopyButton value={code} label={t('نسخ شيفرة التجربة', 'Copy the code of the trial')} /></h3>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard */}
          <section className="site-code" dir="ltr" tabIndex={0} aria-label={t('شيفرة التجربة', 'Code of the trial')}><pre><code>{code}</code></pre></section>
        </>
      ) : null}
    </>
  );
}
