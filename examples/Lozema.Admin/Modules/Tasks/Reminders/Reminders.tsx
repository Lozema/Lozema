/** @jsxImportSource react */
import { Button, Callout, DateTimePicker, EmptyState, Field, Icon, IconButton, NumberInput, Select, showToast, Skeleton } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask, momentText, say } from '../../Shared/page.tsx';
import { number } from '../parts.tsx';
import type { PartProps } from '../Page/parts.ts';
import { beforeText } from './before.ts';

interface Reminder { ReminderId: number; MinutesBefore?: number; NextDate?: string; RepeatDays?: number }
interface Reminders extends ServiceResponse { Reminders: Reminder[]; IsMuted: boolean }
type Kind = 'moment' | 'before' | 'after';
type Unit = '1' | '60' | '1440';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskReminders.${key}`), ...values);
const HOUR = 3_600_000;
const later = (hours: number) => new Date(Date.now() + hours * HOUR).toISOString();

/** The reminders that this person set for themselves on the task. Nobody else sees them. */
export default function RemindersPart({ task: { Entity: { TaskId, DueDate, Version } } }: PartProps) {
  const [found, setFound] = useState<Reminders>();
  const [problem, setProblem] = useState<string>();
  const [wrong, setWrong] = useState<string>();
  const [kind, setKind] = useState<Kind>('moment');
  const [moment, setMoment] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | null>(1);
  const [unit, setUnit] = useState<Unit>('60');
  const [isBusy, setBusy] = useState(false);
  const [edition, setEdition] = useState(0);
  const read = useCallback(() => ask<Reminders>('Tasks/Reminder/List', { TaskId }).then(answer => { setFound(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message)), [TaskId]);
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new version can have another due day
  useEffect(() => { void read(); }, [read, Version]);
  if (!found) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={read}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton />;

  const add = async (Reminder: Omit<Reminder, 'ReminderId'>) => {
    setBusy(true);
    try {
      setFound(await ask<Reminders>('Tasks/Reminder/Add', { TaskId, Reminder }));
      setWrong(undefined);
      setMoment(null);
      setRepeat(null);
      setEdition(count => count + 1);
      showToast(text('Added'));
    } catch (error) {
      setWrong((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const save = () => {
    if (kind === 'moment') {
      if (moment) void add({ NextDate: moment, ...(repeat ? { RepeatDays: repeat } : {}) });
      else setWrong(text('MomentNeeded'));
    } else if (amount) void add({ MinutesBefore: amount * Number(unit) * (kind === 'after' ? -1 : 1) });
    else setWrong(text('AmountNeeded'));
  };
  const remove = async (one: Reminder) => {
    try {
      await ask('Tasks/Reminder/Remove', { ReminderId: one.ReminderId });
      showToast(text('Removed'));
      await read();
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  const nameOf = (one: Reminder) => (one.NextDate ? momentText(one.NextDate) : beforeText(one.MinutesBefore!));
  return (
    <div className="task-part">
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      <p className="lz-soft">{text('Mine')}</p>
      {found.IsMuted ? <Callout title={text('Muted')}>{text('MutedText')}</Callout> : null}
      {found.Reminders.length ? <ul className="task-files">{found.Reminders.map(one => (
        <li key={one.ReminderId} data-reminder={one.ReminderId}>
          <Icon name="bell" />
          <div><bdi>{nameOf(one)}</bdi>{one.RepeatDays ? <p className="task-facts"><span>{text('EveryDays', number(one.RepeatDays))}</span></p> : null}{!one.NextDate && !DueDate ? <p className="task-facts"><span>{text('NoDue')}</span></p> : null}</div>
          <IconButton icon="trash" variant="quiet" label={text('Remove', nameOf(one))} onClick={() => remove(one)} />
        </li>
      ))}</ul> : <EmptyState kind="noData" level={3} title={text('None')} text="" />}
      <div className="task-composer-ends">
        <span>{text('RemindIn')}</span>
        {([['Hour', 1], ['ThreeHours', 3], ['Day', 24], ['Week', 168]] as const).map(([key, hours]) => <Button key={key} size="sm" disabled={isBusy} onClick={() => add({ NextDate: later(hours) })}>{text(key)}</Button>)}
      </div>
      <div className="task-reminder-form" key={edition}>
        <Field label={text('When')}><Select<Kind> required value={kind} onChange={value => { if (value) setKind(value); setWrong(undefined); }} items={[{ value: 'moment', text: text('AtMoment') }, { value: 'before', text: text('Before') }, { value: 'after', text: text('After') }]} /></Field>
        {kind === 'moment' ? <>
          <Field label={text('Moment')} error={wrong}><DateTimePicker value={moment} onChange={value => { setMoment(value); setWrong(undefined); }} /></Field>
          <Field label={text('Repeat')} hint={text('RepeatHint')}><NumberInput min={1} max={366} decimals={0} value={repeat} onChange={setRepeat} /></Field>
        </> : <>
          <Field label={text('Amount')} error={wrong}><NumberInput min={1} max={999} decimals={0} value={amount} onChange={value => { setAmount(value); setWrong(undefined); }} /></Field>
          <Field label={text('Unit')}><Select<Unit> required value={unit} onChange={value => { if (value) setUnit(value); }} items={[{ value: '1', text: text('Minutes') }, { value: '60', text: text('Hours') }, { value: '1440', text: text('Days') }]} /></Field>
        </>}
        <Button icon="plus" busy={isBusy} onClick={save}>{text('Add')}</Button>
      </div>
    </div>
  );
}
