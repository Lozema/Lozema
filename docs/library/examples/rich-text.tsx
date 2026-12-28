/** @jsxImportSource react */
import { Button, Field } from '@lozema/react';
import { RichTextEditor } from '@lozema/react/rich-text';
import { textPictures } from '@lozema/react/rich-text-pictures';
import { useState } from 'react';
import { Mention } from '../../../examples/Lozema.Admin/Modules/Tasks/Comments/Mention';
import type { Example } from './main';

type Words = Parameters<Example>[0];
const saved = (t: Words) => t(
  '<h2>كرسي مكتب</h2><p>ظهر <strong>شبكي</strong> وارتفاع قابل للتعديل. راجع <a href="https://example.com/chair">دليل التركيب</a>.</p><p>Made for long working days (8 hours).</p><ul><li><p>الوزن 12 كجم</p></li><li><p>ضمان سنتان</p></li></ul><table><tbody><tr><th><p>اللون</p></th><th><p>الكمية</p></th></tr><tr><td><p>أسود</p></td><td><p>40</p></td></tr></tbody></table>',
  '<h2>Office chair</h2><p>A <strong>mesh</strong> back and an adjustable height. See the <a href="https://example.com/chair">guide</a>.</p><p>مناسب لساعات العمل الطويلة (8 ساعات).</p><ul><li><p>Weight 12 kg</p></li><li><p>Two years of warranty</p></li></ul><table><tbody><tr><th><p>Color</p></th><th><p>Quantity</p></th></tr><tr><td><p>Black</p></td><td><p>40</p></td></tr></tbody></table>',
);

function Texts({ t, start }: { t: Words; start: string }) {
  const [text, setText] = useState(start);
  const [isAsked, setAsked] = useState(false);
  return (
    <>
      <h1>{t('نص منسق', 'Formatted text')}</h1>
      <Field label={t('وصف المنتج', 'Description of the product')} hint={t('يظهر في صفحة المنتج.', 'Shown on the page of the product.')} required error={isAsked && !text ? t('اكتب وصفًا.', 'Write a description.') : null}>
        <RichTextEditor value={text} onChange={setText} />
      </Field>
      <p className="lib-row">
        <Button variant="main" onClick={() => setAsked(true)}>{t('حفظ', 'Save')}</Button>
        <Button onClick={() => setText(t('<p>نص آخر</p>', '<p>Another text</p>'))}>{t('سجل آخر', 'Another record')}</Button>
      </p>
      <h2>{t('للقراءة فقط', 'Read only')}</h2>
      <RichTextEditor readOnly aria-label={t('الوصف المحفوظ', 'The saved description')} value={text} />
      <output data-text={text} />
    </>
  );
}

/* Stands for the server: `fail` in the name fails once, `slow` waits. */
function Pictures({ t }: { t: Words }) {
  const [text, setText] = useState(t('<p>قبل الصورة</p><p>بعد الصورة</p>', '<p>Before the picture</p><p>After the picture</p>'));
  const [waiting, setWaiting] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const upload = async (file: File, { signal, onProgress }: { signal: AbortSignal; onProgress: (part: number) => void }) => {
    onProgress(0.4);
    await new Promise(done => {
      setTimeout(done, file.name.includes('slow') ? 30_000 : 60);
      signal.addEventListener('abort', done);
    });
    if (file.name.includes('fail') && !tried.includes(file.name)) {
      setTried(now => [...now, file.name]);
      throw new Error(t('الملف ليس صورة سليمة.', 'The file is not a good picture.'));
    }
    return file.name.includes('elsewhere') ? 'https://example.com/a.png' : `/docs/library/dist/pictures/${file.name.includes('side') ? 'chair-side' : 'chair-front'}.svg`;
  };
  return (
    <>
      <h1>{t('نص بصور', 'A text with pictures')}</h1>
      <Field label={t('وصف المنتج', 'Description of the product')}>
        <RichTextEditor value={text} onChange={setText} pictures={textPictures({ upload, maxSize: 1000, onWaiting: setWaiting })} />
      </Field>
      <p className="lib-row">
        <Button variant="main" disabled={waiting > 0}>{t('حفظ', 'Save')}</Button>
        <Button onClick={() => setText(t('<p>نص آخر</p>', '<p>Another text</p>'))}>{t('سجل آخر', 'Another record')}</Button>
      </p>
      <h2>{t('للقراءة فقط', 'Read only')}</h2>
      <RichTextEditor readOnly aria-label={t('الوصف المحفوظ', 'The saved description')} value={text} />
      <h2>{t('أدوات قليلة، بلا إضافة صور', 'Few tools, without adding pictures')}</h2>
      <RichTextEditor aria-label={t('ملاحظة', 'Note')} value={text} onChange={setText} tools={['undo', 'bold', 'picture', 'link']} />
      <output data-text={text} data-waiting={waiting} />
    </>
  );
}
export const richTextPictures: Example = t => <Pictures t={t} />;

export const richText: Example = t => <Texts t={t} start={saved(t)} />;
export const richTextEmpty: Example = t => <Texts t={t} start="" />;

function Named({ t }: { t: Words }) {
  const [text, setText] = useState('');
  const [named, setNamed] = useState<string[]>([]);
  const people = [
    { value: 'sara', text: t('سارة أحمد', 'Sara Ahmed') }, { value: 'salem', text: t('سالم علي', 'Salem Ali') },
    { value: 'mona', text: t('منى حسن', 'Mona Hassan') }, { value: 'omar', text: t('عمر خالد', 'Omar Khaled') },
  ];
  return (
    <>
      <h1>{t('ذكر الأشخاص', 'Naming people')}</h1>
      <Field label={t('تعليق', 'Comment')} hint={t('اكتب @ ثم الاسم.', 'Type @ and a name.')}>
        <RichTextEditor value={text} onChange={setText} renderHelper={props => <Mention {...props} label={t('الأشخاص', 'People')} people={people} onMention={person => setNamed(now => [...now, person.value])} />} />
      </Field>
      <output data-text={text} data-named={named.join(' ')} />
    </>
  );
}
export const richTextNamed: Example = t => <Named t={t} />;

/* The page answers after a moment, as a busy one does. */
function Late({ t }: { t: Words }) {
  const [text, setText] = useState('');
  return (
    <>
      <h1>{t('صفحة مشغولة', 'A busy page')}</h1>
      <Field label={t('ملاحظة', 'Note')}><RichTextEditor value={text} onChange={html => { setTimeout(() => setText(html), 100); }} /></Field>
      <p className="lib-row"><Button onClick={() => setText('')}>{t('نص جديد', 'New text')}</Button></p>
      <output data-text={text} />
    </>
  );
}
export const richTextLate: Example = t => <Late t={t} />;
