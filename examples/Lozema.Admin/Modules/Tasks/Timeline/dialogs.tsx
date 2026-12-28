/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Button, Callout, CloseButton, DatePicker, Dialog, ErrorSummary, Field, TextInput, type FormError } from '@lozema/react';
import { useState } from 'react';
import { reader } from '../../Shared/page.tsx';
import { number, TaskNumber, text as shared } from '../parts.tsx';
import type { Change, Line, PreviewAnswer } from './plan.ts';
import { text } from './words.ts';

const day = (value: string | undefined) => (value ? formatDate(value.slice(0, 10), reader) : null);
const dates = (start: string | undefined, due: string | undefined) => { const shown = [day(start), day(due)].filter(Boolean); return shown.length ? <span className="lz-num">{shown.join(' – ')}</span> : text('NoDates'); };

/**
 * What new dates mean for other tasks. Nothing is stored before the person has said which of them to move. Tasks that they do not see are
 * counted and never named.
 */
export function ChangesDialog({ found: { Changes: changes, Hidden: hidden }, onApply, onClose }: { found: PreviewAnswer; onApply: (changes: Change[]) => Promise<void>; onClose: () => void }) {
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const wished = changes.filter(change => change.IsWished);
  const follow = changes.filter(change => !change.IsWished && !change.Stays);
  const stay = changes.filter(change => !change.IsWished && change.Stays);
  const run = async (some: Change[]) => {
    setBusy(true);
    try {
      await onApply(some);
      return onClose();
    } catch (error) {
      setProblem((error as Error).message);
    }
    return setBusy(false);
  };
  const list = (title: string, some: Change[]) => (
    <section className="gantt-changes">
      <h3>{title}</h3>
      <ul className="task-brief">{some.map(change => (
        <li key={change.TaskId}>
          <div><bdi>{change.Title}</bdi> <TaskNumber id={change.TaskId} /></div>
          <div className="gantt-change"><span><span className="lz-sr">{text('Was')} </span><s>{dates(change.OldStart, change.OldDue)}</s></span> <span><span className="lz-sr">{text('Becomes')} </span><strong>{dates(change.StartDate, change.DueDate)}</strong></span></div>
        </li>
      ))}</ul>
    </section>
  );
  return (
    <Dialog open title={text('Changes')} onClose={onClose} onSubmit={() => run([...wished, ...follow])} footer={<>
      <CloseButton />
      {follow.length ? <Button busy={isBusy} onClick={() => run(wished)}>{text('OnlyThis')}</Button> : null}
      <Button variant="main" type="submit" busy={isBusy}>{follow.length ? text('MoveAll', number(wished.length + follow.length)) : text('MoveAnyway')}</Button>
    </>}>
      <div className="task-form">
        {problem ? <Callout tone="danger" title={problem} announce /> : null}
        <p>{text('ChangesText')}</p>
        {wished.some(change => change.IsTooEarly) ? <Callout tone="warning" title={text('TooEarly')} /> : null}
        {list(text('YouMoved'), wished)}
        {follow.length ? list(text('Follow'), follow) : null}
        {stay.length ? <>{list(text('Stay'), stay)}<p className="lz-soft">{text('StayText')}</p></> : null}
        {hidden ? <Callout tone="info" title={text('Hidden', number(hidden))} /> : null}
      </div>
    </Dialog>
  );
}

/** The dates of a task as fields, in place of dragging its bar. */
export function DaysDialog({ task, onSave, onClose }: { task: Line; onSave: (start: string | null, due: string | null) => void; onClose: () => void }) {
  const [from] = useState({ start: task.StartDate?.slice(0, 10) ?? null, due: task.DueDate?.slice(0, 10) ?? null });
  const [values, setValues] = useState(from);
  const [bad, setBad] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const set = (name: 'start' | 'due') => (value: string | null, problem: unknown) => {
    setValues(now => ({ ...now, [name]: value }));
    setBad(now => new Set(problem ? [...now, name] : [...now].filter(one => one !== name)));
  };
  const save = () => {
    const wrong = [...bad].map(name => ({ fieldId: `days-${name}`, message: text('BadDate') }));
    if (!wrong.length && values.start && values.due && values.start > values.due) wrong.push({ fieldId: 'days-due', message: text('WrongOrder') });
    if (wrong.length) { setErrors(wrong); setAttempt(count => count + 1); return; }
    onClose();
    if (values.start !== from.start || values.due !== from.due) onSave(values.start, values.due);
  };
  const errorOf = (name: string) => errors.find(error => error.fieldId === `days-${name}`)?.message;
  return (
    <Dialog open size="sm" title={text('Dates')} dirty={values.start !== from.start || values.due !== from.due} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{text('Next')}</Button></>}>
      <div className="task-form">
        <p className="task-about"><bdi>{task.Title}</bdi></p>
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id="days-start" label={text('Start')} error={errorOf('start')}><DatePicker value={values.start} onChange={set('start')} /></Field>
        <Field id="days-due" label={text('Due')} error={errorOf('due')}><DatePicker value={values.due} onChange={set('due')} /></Field>
      </div>
    </Dialog>
  );
}

export function BaselineDialog({ onSave, onClose }: { onSave: (name: string) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    if (!name.trim()) return setProblem(text('NameNeeded'));
    setBusy(true);
    try {
      await onSave(name.trim());
      return onClose();
    } catch (error) {
      setProblem((error as Error).message);
    }
    return setBusy(false);
  };
  return (
    <Dialog open size="sm" title={text('KeepBaseline')} dirty={name !== ''} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{shared('Save')}</Button></>}>
      <Field label={text('BaselineName')} hint={text('BaselineHint')} required error={problem}><TextInput maxLength={100} dir="auto" value={name} onChange={value => { setName(value); setProblem(undefined); }} /></Field>
    </Dialog>
  );
}
