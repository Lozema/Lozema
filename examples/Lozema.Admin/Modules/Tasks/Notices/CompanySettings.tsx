/** @jsxImportSource react */
import { Button, Callout, Combobox, Field, FormSection, MultiSelect, NumberInput, showToast, Skeleton, Switch } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ask, Refusal, say } from '../../Shared/page.tsx';
import { zoneItems } from './zones.ts';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskCompany.${key}`), ...values);
const zones = zoneItems();
type Limits = ServiceResponse & { LargestMegabytes: number; MostFiles: number; Kinds: string[]; KindNames: Record<string, string> };
type Notices = ServiceResponse & { CompanyZone?: string; EscalateAfter?: number };
interface Values {
  largest: number | null;
  most: number | null;
  kinds: string[];
  zone: string | null;
  escalate: number | null;
  /** Null for whoever may not change it: that takes the right Settings:System. */
  separate: boolean | null;
}

function Form({ start, kinds }: { start: Values; kinds: Record<string, string> }) {
  const [stored, setStored] = useState(start);
  const [form, setForm] = useState(start);
  const [problem, setProblem] = useState<{ part: 'files' | 'zone' | 'escalate' | 'separate'; message: string }>();
  const [isBusy, setBusy] = useState(false);
  const change = (part: Partial<Values>) => { setForm(now => ({ ...now, ...part })); setProblem(undefined); };
  const errorOf = (part: 'files' | 'zone' | 'escalate' | 'separate') => (problem?.part === part ? problem.message : null);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    /* Four settings with a service each. Only what is new is sent, and what was stored before a refusal stays stored. */
    const same = (...keys: (keyof Values)[]) => keys.every(key => JSON.stringify(stored[key]) === JSON.stringify(form[key]));
    const steps = [
      { part: 'files', keys: ['largest', 'most', 'kinds'], send: () => ask('Tasks/File/SetLimits', { LargestMegabytes: form.largest ?? 0, MostFiles: form.most ?? 0, Kinds: form.kinds }) },
      { part: 'zone', keys: ['zone'], send: () => ask('Tasks/Notice/SetCompanyZone', { TimeZone: form.zone }) },
      { part: 'escalate', keys: ['escalate'], send: () => ask('Tasks/Notice/SetEscalation', { Days: form.escalate }) },
      { part: 'separate', keys: ['separate'], send: () => ask('Approvals/Approval/SetPolicy', { SeparateDuties: form.separate }) },
    ] as const;
    let part: (typeof steps)[number]['part'] = 'files';
    try {
      for (const step of steps) {
        if (same(...step.keys)) continue;
        part = step.part;
        // oxlint-disable-next-line no-await-in-loop -- one after the other, so that a refusal belongs to one of them
        await step.send();
        setStored(now => ({ ...now, ...Object.fromEntries(step.keys.map(key => [key, form[key]])) }));
      }
      setProblem(undefined);
      showToast(text('Saved'));
    } catch (error) {
      setProblem({ part, message: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="host-fields" onSubmit={save} noValidate>
      {problem?.part === 'separate' ? <Callout tone="danger" title={problem.message} announce /> : null}
      <FormSection title={text('Files')}>
        <Field label={text('Largest')} required error={errorOf('files')}><NumberInput min={1} max={50} decimals={0} value={form.largest} onChange={value => change({ largest: value })} /></Field>
        <Field label={text('Most')} required><NumberInput min={1} max={500} decimals={0} value={form.most} onChange={value => change({ most: value })} /></Field>
        <Field label={text('Kinds')} hint={text('KindsHint')} required className="lz-wide"><MultiSelect items={Object.entries(kinds).map(([value, name]) => ({ value, text: name }))} value={form.kinds} onChange={value => change({ kinds: value })} /></Field>
      </FormSection>
      <FormSection title={text('Days')}>
        <Field label={text('Zone')} hint={text('ZoneHint')} error={errorOf('zone')}><Combobox items={zones.some(one => one.value === form.zone) || !form.zone ? zones : [{ value: form.zone, text: form.zone }, ...zones]} value={form.zone} onChange={value => change({ zone: value })} /></Field>
        <Field label={text('Escalate')} hint={text('EscalateHint')} error={errorOf('escalate')}><NumberInput min={1} max={90} decimals={0} value={form.escalate} onChange={value => change({ escalate: value })} /></Field>
      </FormSection>
      {form.separate === null ? null : <FormSection title={text('Approvals')}>
        <div className="lz-wide"><Switch label={text('Separate')} hint={text('SeparateHint')} checked={form.separate} onChange={on => change({ separate: on })} /></div>
      </FormSection>}
      <div><Button variant="main" type="submit" busy={isBusy}>{text('Save')}</Button></div>
    </form>
  );
}

/** File limits, the zone of the company, the notice for a late task and who may approve. For people with the right Tasks:Settings. */
export default function CompanySettings() {
  const [found, setFound] = useState<{ start: Values; kinds: Record<string, string> }>();
  const [problem, setProblem] = useState<string>();
  const read = useCallback(() => Promise.all([ask<Limits>('Tasks/File/Limits', {}), ask<Notices>('Tasks/Notice/Settings', {}), ask<ServiceResponse & { SeparateDuties: boolean }>('Approvals/Approval/Policy', {}).catch((error: Error) => { if (error instanceof Refusal && error.code === 'AccessDenied') return null; throw error; })]).then(
    ([limits, notices, policy]) => setFound({ kinds: limits.KindNames, start: { largest: limits.LargestMegabytes, most: limits.MostFiles, kinds: limits.Kinds, zone: notices.CompanyZone ?? null, escalate: notices.EscalateAfter ?? null, separate: policy?.SeparateDuties ?? null } }),
    (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);
  if (found) return <Form {...found} />;
  return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={() => { setProblem(undefined); void read(); }}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton shape="record" />;
}
