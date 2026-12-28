/** @jsxImportSource react */
import { Button, CloseButton, DatePicker, Dialog, ErrorSummary, Field, TimePicker, type FormError } from '@lozema/react';
import { useState } from 'react';
import { Refusal } from '../../Shared/page.tsx';
import { text as shared } from '../parts.tsx';
import type { Dates } from './events.ts';
import { text } from './words.ts';

const FIELDS = { Start: 'dates-start', StartHour: 'dates-start-hour', Due: 'dates-due', DueHour: 'dates-due-hour' } as const;
type Name = keyof typeof FIELDS;

/** The dates of a task as fields: for a phone, and for whoever does not want to drag. */
export default function DatesDialog({ title, dates, onSave, onClose }: { title: string; dates: Dates; onSave: (dates: Dates) => Promise<void>; onClose: () => void }) {
  const [start] = useState(() => ({ Start: dates.Start?.slice(0, 10) ?? null, StartHour: dates.Start?.slice(11) || null, Due: dates.End?.slice(0, 10) ?? null, DueHour: dates.End?.slice(11) || null }));
  const [values, setValues] = useState<Record<Name, string | null>>(start);
  const [bad, setBad] = useState<ReadonlySet<Name>>(new Set());
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const fail = (found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const set = (name: Name) => (value: string | null, problem: unknown) => {
    setValues(now => ({ ...now, [name]: value }));
    setBad(now => { const next = new Set(now); if (problem) next.add(name); else next.delete(name); return next; });
  };
  const at = (day: string | null, hour: string | null) => day && (hour ? `${day}T${hour}` : day);
  const save = async () => {
    const wrong: FormError[] = [...bad].map(name => ({ fieldId: FIELDS[name], message: text('BadDates') }));
    for (const [day, hour] of [['Start', 'StartHour'], ['Due', 'DueHour']] as const) if (values[hour] && !values[day] && !bad.has(day)) wrong.push({ fieldId: FIELDS[day], message: text('HourNeedsDay') });
    if (wrong.length) return fail(wrong);
    setBusy(true);
    try {
      await onSave({ Start: at(values.Start, values.StartHour), End: at(values.Due, values.DueHour) });
      return onClose();
    } catch (error) {
      const field = error instanceof Refusal ? error.field : undefined;
      fail([{ message: (error as Error).message, fieldId: field?.startsWith('Start') ? FIELDS.Start : field ? FIELDS.Due : undefined }]);
    }
    return setBusy(false);
  };
  const errorOf = (name: Name) => errors.find(error => error.fieldId === FIELDS[name])?.message;
  const isDirty = (Object.keys(start) as Name[]).some(name => start[name] !== values[name]);
  const pair = (day: 'Start' | 'Due', hour: 'StartHour' | 'DueHour') => (
    <div className="task-pair">
      <Field id={FIELDS[day]} label={text(day)} error={errorOf(day)}><DatePicker value={values[day]} onChange={set(day)} /></Field>
      <Field id={FIELDS[hour]} label={text(hour)} hint={text('HourHint')} error={errorOf(hour)}><TimePicker value={values[hour]} onChange={set(hour)} /></Field>
    </div>
  );
  return (
    <Dialog open title={text('Dates')} dirty={isDirty} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{shared('Save')}</Button></>}>
      <div className="task-form">
        <p className="task-about"><bdi>{title}</bdi></p>
        <ErrorSummary errors={errors} attempt={attempt} />
        {pair('Start', 'StartHour')}
        {pair('Due', 'DueHour')}
      </div>
    </Dialog>
  );
}
