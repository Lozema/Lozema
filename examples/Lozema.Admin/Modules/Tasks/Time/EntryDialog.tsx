/** @jsxImportSource react */
import { Button, Checkbox, CloseButton, Combobox, DatePicker, Dialog, ErrorSummary, Field, showToast, TextArea, TextInput } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useRef, useState } from 'react';
import { ask, Refusal, zone } from '../../Shared/page.tsx';
import { listTasks, page, statusName, todayHere } from '../client.ts';
import { hoursOf, minutesOf, type Entry } from './hours.ts';
import { text, timeChanged } from './time.ts';

interface Props {
  /** For a change. Without it hours are added. */
  entry?: Entry | undefined;
  /** What the page knows already. */
  task?: { TaskId: number; Title: string } | undefined;
  day?: string | undefined;
  onClose: () => void;
}
const FIELDS = ['TaskId', 'Day', 'Minutes'] as const;
type FieldName = (typeof FIELDS)[number];

const load = async (query: string) => ((await listTasks({ Filter: { Open: true }, ContainsText: query, Sort: ['LastChanged DESC'], Take: 20 })).Entities ?? []).map(one => ({ value: String(one.TaskId), text: one.Title, detail: `T-${one.TaskId} · ${statusName(one)}` }));

/** Hours by hand, or a change of hours that were recorded. Somebody else's hours keep their task. */
export default function EntryDialog({ entry, task, day, onClose }: Props) {
  const about = entry ? (entry.TaskId ? { TaskId: entry.TaskId, Title: entry.Title! } : undefined) : task;
  const start = { task: about ? String(about.TaskId) : null, title: about?.Title, day: (entry?.Day ?? day ?? todayHere()).slice(0, 10) as string | null, hours: entry ? hoursOf(entry.Minutes) : '', note: entry?.Note ?? '', isBillable: entry?.IsBillable ?? false };
  const [form, setForm] = useState(start);
  const [errors, setErrors] = useState<Partial<Record<FieldName | 'other', string>>>({});
  const [isBusy, setBusy] = useState(false);
  /* The same for every try to add these hours, so that a lost answer does not count them twice. */
  const request = useRef(crypto.randomUUID());
  const change = (part: Partial<typeof start>, field?: FieldName) => { setForm(now => ({ ...now, ...part })); if (field) setErrors(now => ({ ...now, [field]: undefined })); request.current = crypto.randomUUID(); };
  const isFixed = Boolean(task) || (entry !== undefined && (entry.UserId !== page.Me || !entry.TaskId));
  const save = async () => {
    const minutes = minutesOf(form.hours);
    const wrong = { ...(form.task || isFixed ? {} : { TaskId: text('TaskNeeded') }), ...(form.day ? {} : { Day: text('DayNeeded') }), ...(minutes === null ? { Minutes: text('HoursNeeded') } : {}) };
    setErrors(wrong);
    if (Object.keys(wrong).length) return;
    setBusy(true);
    const Entity = { ...(form.task && !(entry && isFixed) ? { TaskId: Number(form.task) } : {}), Day: form.day, Minutes: minutes, Note: form.note, IsBillable: form.isBillable };
    try {
      await (entry
        ? ask<ServiceResponse>('Tasks/Time/Update', { Key: { TimeEntryId: entry.TimeEntryId, Version: entry.Version }, Entity, TimeZone: zone })
        : ask<ServiceResponse>('Tasks/Time/Create', { RequestId: request.current, Entity, TimeZone: zone }));
      onClose();
      showToast(text('Recorded'));
      timeChanged();
    } catch (error) {
      const field = error instanceof Refusal ? FIELDS.find(one => one === error.field) : undefined;
      setErrors({ [field ?? 'other']: (error as Error).message });
      setBusy(false);
    }
  };
  return (
    <Dialog open size="sm" title={text(entry ? 'Change' : 'Add')} dirty={JSON.stringify(form) !== JSON.stringify(start)} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('Record')}</Button></>}>
      <div className="time-form">
        <ErrorSummary errors={errors.other ? [{ message: errors.other }] : []} />
        {isFixed ? <p className="task-about"><bdi>{form.title ?? text('HiddenTask')}</bdi></p>
          : <Field label={text('Task')} required error={errors.TaskId}><Combobox load={load} value={form.task} selected={form.task ? { value: form.task, text: form.title ?? '' } : null} onChange={(value, item) => change({ task: value, title: item?.text }, 'TaskId')} /></Field>}
        <Field label={text('Day')} required error={errors.Day}><DatePicker max={todayHere()} value={form.day} onChange={value => change({ day: value }, 'Day')} /></Field>
        <Field label={text('Hours')} hint={text('HoursHint')} required error={errors.Minutes}><TextInput dir="ltr" autoComplete="off" value={form.hours} onChange={hours => change({ hours }, 'Minutes')} /></Field>
        <Field label={text('Note')}><TextArea rows={2} maxLength={500} value={form.note} onChange={note => change({ note })} /></Field>
        <Checkbox label={text('Billable')} checked={form.isBillable} onChange={isBillable => change({ isBillable })} />
      </div>
    </Dialog>
  );
}
