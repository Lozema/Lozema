/** @jsxImportSource react */
import { matches } from '@lozema/core';
import { Badge, Button, EmptyState, FilterBar, Field, PageHeader, ProgressBar, Select, showToast, SidePanel, TranslationFields } from '@lozema/react';
import { useState } from 'react';
import { wait } from './data';
import { PageState, type PatternProps } from './PageState';
import { Table } from './Table';

interface Text { key: string; ar: string; en: string }
const start: readonly Text[] = [
  { key: 'Orders.Created', ar: 'أُنشئ الطلب {0}', en: 'Order {0} was created' },
  { key: 'Orders.Total', ar: 'الإجمالي {0} من {1}', en: '' },
  { key: 'Orders.Cancel', ar: 'إلغاء الطلب', en: 'Cancel order' },
  { key: 'Products.OutOfStock', ar: 'نفد مخزون {0}', en: '{0} is out of stock' },
  { key: 'Account.Welcome', ar: '', en: 'Welcome, {0}' },
];
const placesIn = (text: string) => [...new Set(text.match(/\{\d+\}/g))].toSorted().join(' ');

export function TextsPage({ t, state = 'ready' }: PatternProps) {
  const [texts, setTexts] = useState(start);
  const [words, setWords] = useState('');
  const [show, setShow] = useState<string | null>(null);
  const [edited, setEdited] = useState<Text | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setSaving] = useState(false);
  const isMissing = ({ ar, en }: Text) => !ar || !en;
  const shown = texts.filter(text => (show !== 'missing' || isMissing(text)) && (!words || matches(`${text.key} ${text.ar} ${text.en}`, words)));
  const saved = texts.find(({ key }) => key === edited?.key);
  const isDirty = JSON.stringify(saved) !== JSON.stringify(edited ?? undefined);

  const save = async () => {
    if (!edited || !saved) return;
    /* The program puts a value in each {0}. A text that loses one would hide the value. */
    const needed = placesIn(`${saved.ar} ${saved.en}`);
    const wrong = (['ar', 'en'] as const).filter(language => edited[language] && placesIn(edited[language]) !== needed);
    setErrors(Object.fromEntries(wrong.map(language => [language, needed ? `${t('يجب أن يحتوي النص على:', 'The text must contain:')} ${needed}` : t('لا مكان لقيمة في هذا النص', 'This text has no place for a value')])));
    if (wrong.length) return;
    setSaving(true);
    await wait();
    setSaving(false);
    setTexts(texts.map(one => (one.key === edited.key ? edited : one)));
    setEdited(null);
    showToast(t('حُفظ النص', 'The text is saved'));
  };
  const value = (text: string, language: 'ar' | 'en') => (text ? <span lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>{text}</span> : <Badge tone="warning">{t('ناقص', 'Missing')}</Badge>);
  return (
    <>
      <PageHeader title={t('اللغات والنصوص', 'Languages and texts')} />
      <PageState t={t} state={state} empty={<EmptyState kind="noData" title={t('لا نصوص بعد', 'No texts yet')} />}>
        <div className="pattern">
          <div className="pattern-fields">
            <ProgressBar label="العربية" max={texts.length} value={texts.filter(({ ar }) => ar).length} />
            <ProgressBar label="English" max={texts.length} value={texts.filter(({ en }) => en).length} />
          </div>
          <FilterBar search={words} onSearch={setWords} placeholder={t('المفتاح أو النص', 'Key or text')} count={show ? 1 : 0} onClear={() => setShow(null)} result={`${t('عدد النصوص:', 'Texts:')} ${shown.length}`}>
            <Field label={t('العرض', 'Show')}><Select value={show} onChange={setShow} placeholder={t('كل النصوص', 'All texts')} items={[{ value: 'missing', text: t('الناقصة فقط', 'Missing only') }]} /></Field>
          </FilterBar>
          {shown.length ? (
            <Table label={t('النصوص', 'Texts')} rows={shown} rowId={({ key }) => key} columns={[
              { id: 'key', title: t('المفتاح', 'Key'), render: text => <button type="button" className="pattern-open" aria-haspopup="dialog" onClick={() => { setErrors({}); setEdited(text); }}><bdi className="lz-ltr">{text.key}</bdi></button> },
              { id: 'ar', title: 'العربية', render: ({ ar }) => value(ar, 'ar') },
              { id: 'en', title: 'English', render: ({ en }) => value(en, 'en') },
            ]} />
          ) : <EmptyState kind="noResults" />}
        </div>
      </PageState>
      <SidePanel open={edited !== null} title={edited?.key ?? ''} dirty={isDirty} onClose={() => setEdited(null)} footer={<Button variant="main" busy={isSaving} disabled={!isDirty} onClick={save}>{t('حفظ', 'Save')}</Button>}>
        {edited ? <TranslationFields multiline label={t('النص', 'Text')} hint={t('أبقِ علامات مثل {0} كما هي، فمكانها قيمة من البرنامج', 'Keep marks such as {0}. The program puts a value there')} languages={[{ id: 'ar', name: 'العربية' }, { id: 'en', name: 'English' }]} values={{ ar: edited.ar, en: edited.en }} errors={errors} onChange={(language, text) => setEdited({ ...edited, [language]: text })} /> : null}
      </SidePanel>
    </>
  );
}
