/** @jsxImportSource react */
import { Button, Callout, Combobox, Field, FormSection, MultiSelect, NumberInput, Select, showToast, Switch, TimePicker } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useState, type FormEvent } from 'react';
import { ask, reader, Refusal, say, zone } from '../../Shared/page.tsx';
import { beforeText } from '../Reminders/before.ts';
import { zoneItems } from './zones.ts';

export interface Settings { TimeZone?: string | null; Morning: string; QuietFrom?: string | null; QuietTo?: string | null; RemindBefore: number[]; OverdueEvery?: number | null; Daily: boolean; WeeklyDay?: number | null }
export type Answer = ServiceResponse & { Settings: Settings; ZoneNow: string };

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskNotices.${key}`), ...values);
const OFFSETS = [0, 15, 30, 60, 120, 240, 1440, 2880, 4320, 10_080];
const zones = zoneItems();
/* The first of March 2027 is a Monday. */
const weekdays = [1, 2, 3, 4, 5, 6, 7].map(day => ({ value: String(day), text: new Intl.DateTimeFormat(reader.language, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 2, day))) }));

/** The choices of the person. Its fields are many, so the page shows its frame first and loads them after. */
export default function NoticeForm({ start }: { start: Settings }) {
  const [form, setForm] = useState(start);
  const [hasQuiet, setHasQuiet] = useState(Boolean(start.QuietFrom));
  const [problem, setProblem] = useState<{ field?: string | undefined; message: string }>();
  const [isBusy, setBusy] = useState(false);
  const change = (part: Partial<Settings>) => { setForm(now => ({ ...now, ...part })); setProblem(undefined); };
  const errorOf = (field: keyof Settings) => (problem?.field === field ? problem.message : null);
  const time = (field: 'Morning' | 'QuietFrom' | 'QuietTo') => <TimePicker value={form[field] ?? null} onChange={value => change({ [field]: value ?? '' })} />;
  const save = async (event: FormEvent) => {
    event.preventDefault();
    const empty = !form.Morning ? 'Morning' : hasQuiet && !form.QuietFrom ? 'QuietFrom' : hasQuiet && !form.QuietTo ? 'QuietTo' : undefined;
    if (empty) { setProblem({ field: empty, message: text('TimeNeeded') }); return; }
    setBusy(true);
    try {
      const { Settings: saved } = await ask<Answer>('Tasks/Notice/SaveSettings', { Settings: { ...form, ...(hasQuiet ? {} : { QuietFrom: null, QuietTo: null }) } });
      setForm(saved);
      setProblem(undefined);
      showToast(text('Saved'));
    } catch (error) {
      setProblem({ field: error instanceof Refusal ? error.field : undefined, message: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const offsets = [...new Set([...OFFSETS, ...form.RemindBefore])].toSorted((a, b) => a - b);
  const isShown = ['Morning', 'QuietFrom', 'QuietTo', 'RemindBefore', 'OverdueEvery', 'TimeZone'].includes(problem?.field ?? '');
  return (
    <form className="host-fields" onSubmit={save} noValidate>
      {problem && !isShown ? <Callout tone="danger" title={problem.message} announce /> : null}
      <FormSection title={text('Reminders')}>
        <Field label={text('RemindBefore')} hint={text('RemindHint')} error={errorOf('RemindBefore')} className="lz-wide"><MultiSelect items={offsets.map(minutes => ({ value: String(minutes), text: beforeText(minutes) }))} value={form.RemindBefore.map(String)} onChange={values => change({ RemindBefore: values.map(Number) })} /></Field>
        <Field label={text('OverdueEvery')} hint={text('OverdueHint')} error={errorOf('OverdueEvery')}><NumberInput min={1} max={30} decimals={0} value={form.OverdueEvery ?? null} onChange={value => change({ OverdueEvery: value })} /></Field>
      </FormSection>
      <FormSection title={text('DayTitle')}>
        <Field label={text('TimeZone')} error={errorOf('TimeZone')}><Combobox clearable placeholder={text('ZoneOfDevice', zone.replaceAll('_', ' '))} items={zones.some(one => one.value === form.TimeZone) || !form.TimeZone ? zones : [{ value: form.TimeZone, text: form.TimeZone }, ...zones]} value={form.TimeZone ?? null} onChange={value => change({ TimeZone: value })} /></Field>
        <Field label={text('Morning')} hint={text('MorningHint')} required error={errorOf('Morning')}>{time('Morning')}</Field>
      </FormSection>
      <FormSection title={text('Quiet')}>
        <div className="lz-wide"><Switch label={text('HasQuiet')} hint={text('QuietHint')} checked={hasQuiet} onChange={on => { setHasQuiet(on); if (on && !form.QuietFrom) change({ QuietFrom: '21:00', QuietTo: '07:00' }); }} /></div>
        {hasQuiet ? <><Field label={text('QuietFrom')} required error={errorOf('QuietFrom')}>{time('QuietFrom')}</Field><Field label={text('QuietTo')} required error={errorOf('QuietTo')}>{time('QuietTo')}</Field></> : null}
      </FormSection>
      <FormSection title={text('Summaries')}>
        <Switch label={text('Daily')} hint={text('DailyHint')} checked={form.Daily} onChange={on => change({ Daily: on })} />
        <Field label={text('Weekly')}><Select items={weekdays} placeholder={text('NoWeekly')} value={form.WeeklyDay ? String(form.WeeklyDay) : null} onChange={value => change({ WeeklyDay: value ? Number(value) : null })} /></Field>
      </FormSection>
      <div><Button variant="main" type="submit" busy={isBusy}>{text('Save')}</Button></div>
    </form>
  );
}
