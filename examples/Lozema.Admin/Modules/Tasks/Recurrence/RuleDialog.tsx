/** @jsxImportSource react */
import { Button, Checkbox, CheckboxGroup, CloseButton, DatePicker, Dialog, ErrorSummary, Field, NumberInput, Select, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState, type ReactNode } from 'react';
import { ask, Refusal, zone } from '../../Shared/page.tsx';
import { text as shared } from '../parts.tsx';
import { DAY_OFF, dayText, IN_MONTH, newRule, NTH, text, UNITS, weekday, type Rule, type Unit } from './rule.ts';

const WEEK = [0, 1, 2, 3, 4, 5, 6];
const PAUSE = 300;
const LIMITS = { Every: [1, 366], MonthDay: [1, 31], Times: [1, 10_000], Ahead: [0, 60] } as const;
type NumberField = keyof typeof LIMITS;
type End = 'never' | 'until' | 'times';
const fieldId = (field: string) => `rule-${field}`;
const choices = <Value extends string>(names: Record<Value, string>) => (Object.keys(names) as Value[]).map(value => ({ value, text: text(names[value]) }));

/** When the task comes again. The next days stand below while the person chooses, as the server counts them. */
export default function RuleDialog({ taskId, due, saved, onSaved, onClose }: { taskId: number; due: string; saved: { rule: Rule; ahead: number; version: number } | null; onSaved: () => void; onClose: () => void }) {
  const [start] = useState(() => ({ rule: saved ? { ...saved.rule, From: due } : newRule(due), ahead: saved?.ahead ?? 0 }));
  const [rule, setRule] = useState(start.rule);
  const [ahead, setAhead] = useState<number | null>(start.ahead);
  const [end, setEnd] = useState<End>(start.rule.Until ? 'until' : start.rule.Times ? 'times' : 'never');
  const [bad, setBad] = useState<ReadonlySet<string>>(new Set());
  const [next, setNext] = useState<string[]>();
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const change = (part: Partial<Rule>) => setRule(now => ({ ...now, ...part }));
  const mark = (field: string, isBad: boolean) => setBad(now => (now.has(field) === isBad ? now : new Set(isBad ? [...now, field] : [...now].filter(one => one !== field))));
  const wish: Rule = { ...rule, Until: end === 'until' ? rule.Until ?? null : null, Times: end === 'times' ? rule.Times ?? null : null };
  const missing: [string, boolean][] = [['Until', end === 'until' && !wish.Until], ['Times', end === 'times' && !wish.Times]];
  const isReady = !bad.size && !missing.some(([, isMissing]) => isMissing);
  const asked = isReady ? JSON.stringify(wish) : undefined;
  useEffect(() => {
    if (!asked) return undefined;
    let isWanted = true;
    const timer = setTimeout(() => {
      ask<ServiceResponse & { Next: { DueDate: string }[] }>('Tasks/Recurrence/Preview', { TaskId: taskId, Rule: JSON.parse(asked) as Rule }).then(({ Next }) => { if (isWanted) setNext(Next.map(one => one.DueDate)); }, () => { if (isWanted) setNext(undefined); });
    }, PAUSE);
    return () => { isWanted = false; clearTimeout(timer); };
  }, [asked, taskId]);

  const fail = (found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const badNumber = (field: NumberField) => text('BadNumber', String(LIMITS[field][0]), String(LIMITS[field][1]));
  const save = async () => {
    const wrong = [...new Set([...bad, ...missing.filter(([, isMissing]) => isMissing).map(([field]) => field)])];
    if (wrong.length) return fail(wrong.map(field => ({ fieldId: fieldId(field), message: field === 'Until' ? text('BadDate') : badNumber(field as NumberField) })));
    try {
      await ask('Tasks/Recurrence/Save', { TaskId: taskId, Rule: wish, TimeZone: zone, DaysAhead: ahead ?? 0, Version: saved?.version });
      onSaved();
    } catch (error) {
      fail([{ message: (error as Error).message, fieldId: error instanceof Refusal && error.field === 'DaysAhead' ? fieldId('Ahead') : undefined }]);
    }
  };
  const errorOf = (field: string) => errors.find(error => error.fieldId === fieldId(field))?.message;
  const box = (field: string, label: string, control: ReactNode, hint?: string) => <Field id={fieldId(field)} label={label} error={errorOf(field)} hint={hint}>{control}</Field>;
  const count = (field: NumberField, value: number | null, set: (value: number | null) => void) => <NumberInput min={LIMITS[field][0]} max={LIMITS[field][1]} decimals={0} value={value} onChange={(number, wrong) => { set(number); mark(field, Boolean(wrong) || number === null); }} />;
  const isDirty = JSON.stringify([wish, ahead]) !== JSON.stringify([{ ...start.rule, Until: start.rule.Until ?? null, Times: start.rule.Times ?? null }, start.ahead]);
  /* The week of the company, once the series has it. */
  const week = WEEK.map(day => (day + rule.WeekStart) % 7);
  return (
    <Dialog open title={text(saved ? 'Change' : 'Repeat')} dirty={isDirty} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{shared('Save')}</Button></>}>
      <div className="task-form">
        <ErrorSummary errors={errors} attempt={attempt} />
        <div className="task-pair">
          {box('Every', text('Every'), count('Every', rule.Every, value => change({ Every: value ?? 1 })), text('EveryHint'))}
          {box('Unit', text('Unit'), <Select<Unit> required items={choices(UNITS)} value={rule.Unit} onChange={value => value && change({ Unit: value })} />)}
        </div>
        <Checkbox label={text('AfterCompletion')} hint={text('AfterCompletionHint')} checked={rule.AfterCompletion} onChange={AfterCompletion => change({ AfterCompletion })} />
        {rule.Unit === 'week' && !rule.AfterCompletion ? <Field group label={text('On')}><CheckboxGroup row items={week.map(day => ({ value: String(day), text: weekday(day) }))} value={(rule.Weekdays.length ? rule.Weekdays : [new Date(`${due}T00:00Z`).getUTCDay()]).map(String)} onChange={values => change({ Weekdays: values.map(Number).toSorted((a, b) => a - b) })} /></Field> : null}
        {rule.Unit === 'month' && !rule.AfterCompletion ? <>
          {box('InMonth', text('InMonth'), <Select<Rule['InMonth']> required items={choices(IN_MONTH)} value={rule.InMonth} onChange={value => value && change({ InMonth: value })} />)}
          {rule.InMonth === 'date' ? box('MonthDay', text('MonthDay'), count('MonthDay', rule.MonthDay ?? Number(due.slice(8)), MonthDay => change({ MonthDay })), text('MonthDayHint')) : null}
          {rule.InMonth === 'weekday' ? <div className="task-pair">
            {box('Nth', text('Nth'), <Select required items={['1', '2', '3', '4', '-1'].map(value => ({ value, text: text(NTH[value as keyof typeof NTH]) }))} value={String(rule.Nth)} onChange={value => value && change({ Nth: Number(value) })} />)}
            {box('Weekday', text('Weekday'), <Select required items={week.map(day => ({ value: String(day), text: weekday(day) }))} value={String(rule.Weekday)} onChange={value => value && change({ Weekday: Number(value) })} />)}
          </div> : null}
        </> : null}
        {box('OnDayOff', text('DayOff'), <Select<Rule['OnDayOff']> required items={choices(DAY_OFF)} value={rule.OnDayOff} onChange={value => value && change({ OnDayOff: value })} />)}
        <div className="task-pair">
          {box('Ends', text('Ends'), <Select<End> required items={choices<End>({ never: 'Never', until: 'Until', times: 'Times' })} value={end} onChange={value => { if (!value) return; setEnd(value); mark('Until', false); mark('Times', false); }} />)}
          {end === 'until' ? box('Until', text('UntilDay'), <DatePicker value={rule.Until?.slice(0, 10) ?? null} onChange={(Until, wrong) => { change({ Until }); mark('Until', Boolean(wrong)); }} />) : null}
          {end === 'times' ? box('Times', text('TimesCount'), count('Times', rule.Times ?? null, Times => change({ Times }))) : null}
        </div>
        {box('Ahead', text('Ahead'), count('Ahead', ahead, setAhead))}
        <section aria-labelledby="rule-next" aria-live="polite">
          <h3 id="rule-next" className="task-label">{text('Next')}</h3>
          {rule.AfterCompletion ? <p className="lz-soft">{text('NextLater')}</p> : isReady && next ? next.length ? <ul className="task-days">{next.slice(0, 6).map(day => <li key={day}>{weekday(new Date(`${day.slice(0, 10)}T00:00Z`).getUTCDay())} <bdi className="lz-num" dir="ltr">{dayText(day)}</bdi></li>)}</ul> : <p className="lz-soft">{text('NoNext')}</p> : null}
        </section>
      </div>
    </Dialog>
  );
}
