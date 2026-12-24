/** @jsxImportSource react */
import { Button, Callout, Checkbox, CloseButton, ConfirmDialog, Dialog, ErrorSummary, Field, showToast, TextArea, TextInput } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { hoursOf, minutesOf, type TimerNow } from './hours.ts';
import { startTimer, text, timeChanged } from './time.ts';

export type TimerQuestion = 'stop' | 'discard' | 'other';

/** What was done in this time. The hours can be put right, as when a timer was forgotten. */
function StopDialog({ timer, isTooLong, onClose }: { timer: TimerNow; isTooLong: boolean; onClose: () => void }) {
  const counted = isTooLong ? '' : hoursOf(Math.max(1, Math.round(timer.Seconds / 60)));
  const [form, setForm] = useState({ hours: counted, note: '', isBillable: false });
  const [problem, setProblem] = useState<string>();
  const [other, setOther] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const stop = async () => {
    const minutes = minutesOf(form.hours);
    if (minutes === null) return setProblem(text('HoursNeeded'));
    setBusy(true);
    try {
      /* What was not touched is counted by the server, up to this moment. */
      await ask<ServiceResponse>('Tasks/Time/Stop', { Entity: { ...(form.hours === counted ? {} : { Minutes: minutes }), Note: form.note, IsBillable: form.isBillable } });
      onClose();
      showToast(text('Recorded'));
      timeChanged();
    } catch (error) {
      if (error instanceof Refusal && error.field === 'Minutes') setProblem(error.message); else setOther((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open size="sm" title={text('Stop')} onClose={onClose} onSubmit={stop} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('Record')}</Button></>}>
      <div className="time-form">
        <ErrorSummary errors={other ? [{ message: other }] : []} />
        {isTooLong ? <Callout tone="warning" title={text('TooLong')}>{text('TooLongText')}</Callout> : null}
        <p className="task-about"><bdi>{timer.Title ?? text('HiddenTask')}</bdi></p>
        <Field label={text('Hours')} hint={text('HoursHint')} required error={problem}><TextInput dir="ltr" autoComplete="off" value={form.hours} onChange={hours => { setForm({ ...form, hours }); setProblem(undefined); }} /></Field>
        <Field label={text('Note')}><TextArea rows={2} maxLength={500} value={form.note} onChange={note => setForm({ ...form, note })} /></Field>
        <Checkbox label={text('Billable')} checked={form.isBillable} onChange={isBillable => setForm({ ...form, isBillable })} />
      </div>
    </Dialog>
  );
}

const DAY = 24 * 60 * 60;

/** What a button of the timer asks before it does something. A refusal stays in the dialog. */
export default function TimerDialogs({ asking, timer, task, onClose }: { asking: TimerQuestion; timer?: TimerNow | undefined; task?: number | undefined; onClose: () => void }) {
  if (asking === 'stop') return timer ? <StopDialog timer={timer} isTooLong={timer.Seconds > DAY} onClose={onClose} /> : null;
  const confirmed = async (work: () => Promise<unknown>, said?: string) => {
    await work();
    onClose();
    if (said) showToast(said);
    timeChanged();
  };
  return asking === 'discard'
    ? <ConfirmDialog open title={text('DiscardAsk')} confirmText={text('Discard')} danger onCancel={onClose} onConfirm={() => confirmed(() => ask('Tasks/Time/Discard', {}))}>{text('DiscardText')}</ConfirmDialog>
    : <ConfirmDialog open title={text('OtherAsk')} confirmText={text('OtherConfirm')} onCancel={onClose} onConfirm={() => confirmed(() => startTimer(task!, true), text('Started'))}>{text('OtherText', timer?.Title ?? text('HiddenTask'))}</ConfirmDialog>;
}
