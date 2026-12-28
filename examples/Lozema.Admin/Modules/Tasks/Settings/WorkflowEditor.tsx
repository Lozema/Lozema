/** @jsxImportSource react */
import { Button, Checkbox, ErrorSummary, Field, FormSection, IconButton, MultiSelect, Select, SidePanel, TextInput, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask, reader, say } from '../../Shared/page.tsx';
import { nameOf, type State, type Tone } from '../client.ts';
import { number } from '../parts.tsx';
import { stepped } from '../Projects/form.ts';
import { entityOf, faultsOf, flowOf, inPlaceOf, MOST_STATUSES, NEEDS, withoutStatus, withStatus, type Flow, type FlowFault, type FlowStatus, type Reopening, type StoredWorkflow } from './flow.ts';
import { text, words } from './settings.ts';

const TONES: Record<Tone, string> = { neutral: 'ToneNeutral', info: 'ToneInfo', success: 'ToneSuccess', warning: 'ToneWarning', danger: 'ToneDanger' };
const idOf = (name: string) => `workflow-${name}`;
const errorFor = (flow: Flow) => (fault: FlowFault): FormError => {
  switch (fault.what) {
    case 'name': return { fieldId: idOf('ArabicName'), message: text('NameNeeded') };
    case 'statusName': return { fieldId: idOf(`status-${fault.key}`), message: text('StatusNeedsName') };
    case 'sameName': return { fieldId: idOf(`status-${fault.key}`), message: text('SameName', fault.name) };
    case 'done': return { message: text('DoneNeeded') };
    case 'open': return { message: text('OpenNeeded') };
    case 'rule': return { fieldId: idOf(`rule-${fault.at}`), message: text('RuleIncomplete', number(fault.at + 1)) };
    case 'ruleTwice': return { fieldId: idOf(`rule-${fault.at}`), message: text('RuleTwice', [flow.Rules[fault.at]!.From, flow.Rules[fault.at]!.To].map(key => flow.Statuses.find(one => one.Key === key)?.ArabicName ?? '').join(reader.language === 'ar' ? ' ← ' : ' → ')) };
  }
};

/** A workflow with its statuses and steps. A copy begins with those of another one. */
export default function WorkflowEditor({ workflow, isCopy, onSaved, onClose }: { workflow: StoredWorkflow; isCopy: boolean; onSaved: (all: StoredWorkflow[]) => void; onClose: () => void }) {
  const [saved] = useState(() => flowOf(workflow, isCopy));
  const [flow, setFlow] = useState(saved);
  const [replace, setReplace] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const isDirty = JSON.stringify(flow) !== JSON.stringify(saved);
  const change = (part: Partial<Flow>) => setFlow(now => ({ ...now, ...part }));
  const status = (key: string, part: Partial<FlowStatus>) => change({ Statuses: flow.Statuses.map(one => (one.Key === key ? { ...one, ...part } : one)) });
  const errorOf = (name: string) => errors.find(error => error.fieldId === idOf(name))?.message;
  const calledOf = (one: FlowStatus) => nameOf(one) || text('Unnamed');
  const statusItems = flow.Statuses.map(one => ({ value: one.Key, text: calledOf(one) }));
  const gone = isCopy ? [] : saved.Statuses.filter(one => !flow.Statuses.some(other => other.Key === one.Key));
  const placeOf = (one: FlowStatus) => (flow.Statuses.some(other => other.Key === replace[one.StatusId!]) ? replace[one.StatusId!]! : inPlaceOf(one, flow.Statuses).Key);
  const save = async () => {
    const faults = faultsOf(flow);
    setErrors(faults.map(errorFor(flow)));
    if (faults.length) return setAttempt(count => count + 1);
    setBusy(true);
    try {
      const { Workflows: all } = await ask<ServiceResponse & { Workflows: StoredWorkflow[] }>('Tasks/Workflow/Save', { ...(isCopy ? {} : { WorkflowId: workflow.WorkflowId, Version: workflow.Version }), Entity: entityOf(flow), Replace: Object.fromEntries(gone.map(one => [one.StatusId, placeOf(one)])) });
      return onSaved(all);
    } catch (error) {
      setErrors([{ message: (error as Error).message }]);
      setAttempt(count => count + 1);
      setBusy(false);
    }
  };
  return (
    <SidePanel open width="52rem" title={isCopy ? text('NewWorkflow') : text('EditOne', nameOf(workflow))} dirty={isDirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id={idOf('ArabicName')} label={text('ArabicName')} required error={errorOf('ArabicName')}><TextInput lang="ar" dir="rtl" maxLength={100} value={flow.ArabicName} onChange={ArabicName => change({ ArabicName })} /></Field>
        <Field label={text('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={flow.EnglishName} onChange={EnglishName => change({ EnglishName })} /></Field>
        <Field label={text('Reopen')} hint={text('ReopenHint')}><Select<Reopening> required value={flow.Reopen} items={(Object.keys(words.Reopening) as Reopening[]).map(value => ({ value, text: words.Reopening[value] }))} onChange={Reopen => Reopen && change({ Reopen })} /></Field>
        <FormSection title={text('Statuses')} description={text('StatusesHint')}>
          <Field label={text('Begins')} required><Select required value={flow.Statuses.find(one => one.IsDefault)?.Key ?? null} items={statusItems} onChange={key => change({ Statuses: flow.Statuses.map(one => ({ ...one, IsDefault: one.Key === key })) })} /></Field>
          <div className="lz-wide">
            <ol className="setting-parts">{flow.Statuses.map((one, at) => {
              const called = calledOf(one);
              return (
                <li key={one.Key}>
                  <fieldset className="setting-fields">
                    <legend>{text('StatusAt', number(at + 1))}</legend>
                    <Field id={idOf(`status-${one.Key}`)} label={text('ArabicName')} required error={errorOf(`status-${one.Key}`)}><TextInput lang="ar" dir="rtl" maxLength={100} value={one.ArabicName} onChange={ArabicName => status(one.Key, { ArabicName })} /></Field>
                    <Field label={text('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={one.EnglishName} onChange={EnglishName => status(one.Key, { EnglishName })} /></Field>
                    <Field label={text('Meaning')}><Select<State> required value={one.Category} items={(Object.keys(words.States) as State[]).map(value => ({ value, text: words.States[value] }))} onChange={Category => Category && status(one.Key, { Category })} /></Field>
                    <Field label={text('Tone')}><Select<Tone> required value={one.Tone} items={(Object.keys(TONES) as Tone[]).map(value => ({ value, text: text(TONES[value]) }))} onChange={Tone => Tone && status(one.Key, { Tone })} /></Field>
                    <div className="setting-marks">
                      <Checkbox label={text('NeedsApproval')} checked={one.NeedsApproval} onChange={NeedsApproval => status(one.Key, { NeedsApproval })} />
                      <span className="host-line">
                        <IconButton size="sm" variant="quiet" icon="up" label={text('UpOne', called)} disabled={at === 0} onClick={() => change({ Statuses: stepped(flow.Statuses, at, -1) })} />
                        <IconButton size="sm" variant="quiet" icon="down" label={text('DownOne', called)} disabled={at === flow.Statuses.length - 1} onClick={() => change({ Statuses: stepped(flow.Statuses, at, 1) })} />
                        <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', called)} disabled={one.IsDefault} onClick={() => setFlow(withoutStatus(flow, one.Key))} />
                      </span>
                    </div>
                  </fieldset>
                </li>
              );
            })}</ol>
            <Button size="sm" icon="plus" disabled={flow.Statuses.length >= MOST_STATUSES} onClick={() => setFlow(withStatus(flow, `new-${crypto.randomUUID()}`))}>{text('AddStatus')}</Button>
          </div>
        </FormSection>
        {gone.length ? <FormSection title={text('Removed')} description={text('RemovedText')}>{gone.map(one => <Field key={one.Key} label={text('InPlaceOf', calledOf(one))}><Select required value={placeOf(one)} items={statusItems} onChange={key => key && setReplace(now => ({ ...now, [one.StatusId!]: key }))} /></Field>)}</FormSection> : null}
        <FormSection title={text('Steps')}>
          <div className="lz-wide setting-part">
            <Checkbox label={text('OnlyListed')} hint={text('OnlyListedHint')} checked={flow.OnlyListed} onChange={OnlyListed => change({ OnlyListed })} />
            {flow.OnlyListed ? flow.Statuses.map(one => <Field key={one.Key} label={text('GoesTo', calledOf(one))}><MultiSelect maxShown={8} placeholder={text('Nowhere')} value={flow.Next[one.Key] ?? []} items={statusItems.filter(item => item.value !== one.Key)} onChange={to => change({ Next: { ...flow.Next, [one.Key]: to } })} /></Field>) : null}
          </div>
        </FormSection>
        <FormSection title={text('Rules')} description={text('RulesText')}>
          <div className="lz-wide">
            {flow.Rules.length ? <ol className="setting-parts">{flow.Rules.map((rule, at) => {
              const put = (part: Partial<typeof rule>) => change({ Rules: flow.Rules.map((other, i) => (i === at ? { ...rule, ...part } : other)) });
              return (
                // oxlint-disable-next-line react/no-array-index-key -- a rule has nothing else that names it
                <li key={at}>
                  <fieldset className="setting-fields">
                    <legend>{text('RuleAt', number(at + 1))}</legend>
                    <Field id={idOf(`rule-${at}`)} label={text('RuleFrom')} required error={errorOf(`rule-${at}`)}><Select value={rule.From || null} placeholder="—" items={statusItems} onChange={From => put({ From: From ?? '' })} /></Field>
                    <Field label={text('RuleTo')} required><Select value={rule.To || null} placeholder="—" items={statusItems} onChange={To => put({ To: To ?? '' })} /></Field>
                    <Field label={text('RuleNeeds')} required><MultiSelect value={rule.Needs} items={NEEDS.map(value => ({ value, text: say(`Db.Tasks.Task.${value}`) }))} onChange={Needs => put({ Needs })} /></Field>
                    <div className="setting-marks"><IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveRule', number(at + 1))} onClick={() => change({ Rules: flow.Rules.filter(other => other !== rule) })} /></div>
                  </fieldset>
                </li>
              );
            })}</ol> : null}
            <Button size="sm" icon="plus" onClick={() => change({ Rules: [...flow.Rules, { From: '', To: '', Needs: [] }] })}>{text('AddRule')}</Button>
          </div>
        </FormSection>
      </div>
    </SidePanel>
  );
}
