/** @jsxImportSource react */
import { Button, Checkbox, CloseButton, DatePicker, Dialog, ErrorSummary, Field, TextInput, type FormError } from '@lozema/react';
import { useState } from 'react';
import { text, type Holiday } from './words.ts';

/** One holiday. It goes into the form behind it, which stores all of them together. */
export default function HolidayDialog({ holiday, onDone, onClose }: { holiday: Holiday | null; onDone: (holiday: Holiday) => void; onClose: () => void }) {
  const [start] = useState(() => ({ arabic: holiday?.ArabicName ?? '', english: holiday?.EnglishName ?? '', from: holiday?.FirstDate.slice(0, 10) ?? null, to: holiday?.LastDate.slice(0, 10) ?? null, yearly: holiday?.EveryYear ?? false }));
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const set = (change: Partial<typeof start>) => setValues(now => ({ ...now, ...change }));
  const done = () => {
    const { from, to } = values;
    const wrong: FormError[] = [];
    if (!values.arabic.trim()) wrong.push({ fieldId: 'holiday-arabic', message: text('NameNeeded') });
    if (!from) wrong.push({ fieldId: 'holiday-from', message: text('BadDate') });
    if (!to) wrong.push({ fieldId: 'holiday-to', message: text('BadDate') });
    if (from && to && from > to) wrong.push({ fieldId: 'holiday-to', message: text('WrongOrder') });
    if (wrong.length || !from || !to) { setErrors(wrong); setAttempt(count => count + 1); return; }
    onDone({ ArabicName: values.arabic.trim(), ...(values.english.trim() ? { EnglishName: values.english.trim() } : {}), FirstDate: from, LastDate: to, EveryYear: values.yearly });
  };
  const errorOf = (id: string) => errors.find(error => error.fieldId === id)?.message;
  return (
    <Dialog open title={text(holiday ? 'Edit' : 'Add')} dirty={JSON.stringify(values) !== JSON.stringify(start)} onClose={onClose} onSubmit={done} footer={<><CloseButton /><Button variant="main" type="submit">{text('Done')}</Button></>}>
      <div className="task-form">
        <ErrorSummary errors={errors} attempt={attempt} />
        <div className="task-pair">
          <Field id="holiday-arabic" label={text('ArabicName')} required error={errorOf('holiday-arabic')}><TextInput dir="rtl" maxLength={100} value={values.arabic} onChange={arabic => set({ arabic })} /></Field>
          <Field id="holiday-english" label={text('EnglishName')}><TextInput dir="ltr" maxLength={100} value={values.english} onChange={english => set({ english })} /></Field>
        </div>
        <div className="task-pair">
          {/* The last day follows the first until somebody chooses it. */}
          <Field id="holiday-from" label={text('From')} required error={errorOf('holiday-from')}><DatePicker value={values.from} onChange={from => setValues(now => ({ ...now, from, to: now.to === null || now.to === now.from ? from : now.to }))} /></Field>
          <Field id="holiday-to" label={text('To')} required error={errorOf('holiday-to')}><DatePicker value={values.to} onChange={to => set({ to })} /></Field>
        </div>
        <Checkbox label={text('EveryYear')} hint={text('EveryYearHint')} checked={values.yearly} onChange={yearly => set({ yearly })} />
      </div>
    </Dialog>
  );
}
