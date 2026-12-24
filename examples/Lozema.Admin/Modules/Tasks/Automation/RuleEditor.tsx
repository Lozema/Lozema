/** @jsxImportSource react */
import { Badge, Button, Callout, Checkbox, CloseButton, Combobox, Field, FormSection, IconButton, MultiSelect, NumberInput, Select, showToast, SidePanel, Skeleton, Switch, TextArea, TextInput, type ComboItem } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useRef, useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { listTasks, page, type Task } from '../client.ts';
import type { Choices } from '../Page/task.ts';
import { number } from '../parts.tsx';
import { comma, NEEDS, noRule, noStep, text, TEXTS, wishOf, type Condition, type Named, type Names, type Rule, type Step, type Wish } from './rules.ts';

const itemsOf = (names: Named): { value: string; text: string }[] => Object.entries(names).map(([value, name]) => ({ value, text: name }));
const swapped = <One,>(all: readonly One[], at: number, next: One) => all.map((one, index) => (index === at ? next : one));
const without = <One,>(all: readonly One[], at: number) => all.filter((_, index) => index !== at);

interface Lists { Projects: ComboItem[]; Teams: ComboItem[]; Categories: ComboItem[]; People: ComboItem[] }
const FIELDS = { project: 'Project', state: 'State', priority: 'Priority', kind: 'Kind', category: 'Category', owner: 'TaskOwner', assignee: 'Assignee', team: 'Team', tag: 'Tag' } as const;
const CAN_BE_EMPTY = new Set(['project', 'category', 'assignee', 'team', 'tag']);

function OneCondition({ condition, at, lists, names, onChange, onRemove }: { condition: Condition; at: number; lists: Lists; names: Names; onChange: (next: Condition) => void; onRemove: () => void }) {
  const [asksEmpty, setAsksEmpty] = useState(condition.Values.length === 0 && CAN_BE_EMPTY.has(condition.Field) && condition.Field !== '');
  const items: Record<string, readonly ComboItem[]> = { project: lists.Projects, state: itemsOf(names.States), priority: itemsOf(page.Priorities), kind: itemsOf(page.Kinds), category: lists.Categories, owner: lists.People, assignee: lists.People, team: lists.Teams };
  const test = `${asksEmpty ? 'empty' : 'is'}${condition.Not ? 'Not' : ''}` as const;
  return (
    <fieldset className="task-rule-part">
      <legend className="lz-sr">{text('Conditions')} {number(at + 1)}</legend>
      <div>
      <Field label={text('Field')}><Select required items={Object.entries(FIELDS).map(([value, name]) => ({ value, text: text(name) }))} value={condition.Field} onChange={value => { if (value) { setAsksEmpty(false); onChange({ Field: value, Values: [], Not: false }); } }} /></Field>
      <Field label={text('Test')}><Select<typeof test> required value={test} items={[{ value: 'is', text: text('Is') }, { value: 'isNot', text: text('IsNot') }, ...(CAN_BE_EMPTY.has(condition.Field) ? [{ value: 'empty' as const, text: text('IsEmpty') }, { value: 'emptyNot' as const, text: text('IsFilled') }] : [])]}
        onChange={value => { if (value) { const empty = value.startsWith('empty'); setAsksEmpty(empty); onChange({ ...condition, Values: empty ? [] : condition.Values, Not: value.endsWith('Not') }); } }} /></Field>
      {asksEmpty ? null : condition.Field === 'tag'
        ? <Field label={text('TagValues')} className="lz-wide"><TextInput dir="auto" value={condition.Values.join(comma)} onChange={value => onChange({ ...condition, Values: value.split(/[,،]\s*/) })} onBlur={() => onChange({ ...condition, Values: [...new Set(condition.Values.map(one => one.trim()).filter(Boolean))] })} /></Field>
        : <Field label={text('Values')} className="lz-wide"><MultiSelect items={items[condition.Field] ?? []} value={condition.Values} onChange={value => onChange({ ...condition, Values: value })} /></Field>}
      </div>
      <IconButton icon="trash" variant="quiet" label={text('RemoveCondition', number(at + 1))} onClick={onRemove} />
    </fieldset>
  );
}

function OneAction({ step, at, lists, names, onChange, onRemove, onUp }: { step: Step; at: number; lists: Lists; names: Names; onChange: (next: Step) => void; onRemove?: (() => void) | undefined; onUp?: (() => void) | undefined }) {
  const has = NEEDS[step.Kind] ?? [];
  const change = (part: Partial<Step>) => onChange({ ...step, ...part });
  /* People of the task stand above the named ones: a rule with them fits every task. */
  const people = [...itemsOf(names.Roles).map(one => ({ ...one, value: `r:${one.value}` })), ...lists.People.map(one => ({ ...one, value: `u:${one.value}` }))];
  const chosen = [...step.Roles.map(one => `r:${one}`), ...step.UserIds.map(one => `u:${one}`)];
  const choose = (values: readonly string[]) => change({ Roles: values.filter(one => one.startsWith('r:')).map(one => one.slice(2)), UserIds: values.filter(one => one.startsWith('u:')).map(one => Number(one.slice(2))) });
  return (
    <fieldset className="task-rule-part">
      <legend className="lz-sr">{text('Action')} {number(at + 1)}</legend>
      <div>
      <Field label={`${number(at + 1)}. ${text('Action')}`}><Select required items={itemsOf(names.Actions)} value={step.Kind} onChange={value => value && onChange({ ...step, Kind: value, ...(has.includes('people') && !(NEEDS[value] ?? []).includes('people') ? { Roles: [], UserIds: [] } : {}) })} /></Field>
      {has.includes('person') ? <Field label={text('Person')}><Combobox clearable items={people} value={chosen[0] ?? null} onChange={value => choose(value ? [value] : [])} /></Field> : null}
      {has.includes('people') ? <Field label={text('People')} className="lz-wide"><MultiSelect items={people} value={chosen} onChange={choose} /></Field> : null}
      {has.includes('state') ? <Field label={text('State')}><Select items={itemsOf(names.States)} value={step.State ?? null} onChange={value => change({ State: value })} /></Field> : null}
      {has.includes('priority') ? <Field label={text('Priority')}><Select items={itemsOf(page.Priorities)} value={step.Priority ?? null} onChange={value => change({ Priority: value })} /></Field> : null}
      {has.includes('days') ? <Field label={text('DueIn')}><NumberInput min={0} max={365} decimals={0} value={step.Days ?? null} onChange={value => change({ Days: value })} /></Field> : null}
      {has.includes('order') && chosen.length > 1 ? <Checkbox label={text('InOrder')} checked={step.InOrder} onChange={value => change({ InOrder: value })} /> : null}
      {has.includes('text') ? <Field label={text(TEXTS[step.Kind]!)} hint={text('TextHint', '{title}', '{number}')} className="lz-wide"><TextArea dir="auto" rows={2} maxLength={step.Kind === 'comment' || step.Kind === 'approval' ? 1000 : 300} value={step.Text ?? ''} onChange={value => change({ Text: value })} /></Field> : null}
      </div>
      <span>
        {onUp ? <IconButton icon="up" variant="quiet" label={text('MoveUp', number(at + 1))} onClick={onUp} /> : null}
        {onRemove ? <IconButton icon="trash" variant="quiet" label={text('RemoveAction', number(at + 1))} onClick={onRemove} /> : null}
      </span>
    </fieldset>
  );
}

interface Tried extends ServiceResponse { Holds: boolean; Steps: { Kind: string; IsFine: boolean; Message?: string }[] }
const taskItem = (task: Task): ComboItem => ({ value: String(task.TaskId), text: task.Title, detail: `T-${task.TaskId}` });

/** Shows what the rule would do with one task. Nothing is stored. */
function Trial({ rule, names }: { rule: Wish; names: Names }) {
  const [task, setTask] = useState<ComboItem | null>(null);
  const [found, setFound] = useState<Tried>();
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const run = async () => {
    if (!task) { setProblem(text('TaskNeeded')); return; }
    setBusy(true);
    setFound(undefined);
    try {
      setFound(await ask<Tried>('Tasks/Rule/Try', { TaskId: Number(task.value), Rule: wishOf(rule) }));
      setProblem(undefined);
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <FormSection title={text('Trial')}>
      <Field label={text('TrialTask')} hint={text('TrialHint')} error={problem}><Combobox clearable selected={task} value={task?.value ?? null} onChange={(_, item) => { setTask(item); setFound(undefined); setProblem(undefined); }} load={async query => (await listTasks({ ...(query ? { ContainsText: query } : {}), Sort: ['LastChanged DESC', 'TaskId DESC'], Take: 20 })).Entities?.map(taskItem) ?? []} /></Field>
      <div className="task-rule-try"><Button busy={isBusy} onClick={run}>{text('Try')}</Button></div>
      {found ? <Callout tone={found.Holds && found.Steps.every(step => step.IsFine) ? 'success' : 'warning'} title={text(found.Holds ? 'Holds' : 'HoldsNot')} announce>
        {found.Steps.length ? <ol className="task-tried">{found.Steps.map((step, at) => <li key={at}>{names.Actions[step.Kind]} <Badge tone={step.IsFine ? 'success' : 'danger'}>{text(step.IsFine ? 'Works' : 'Fails')}</Badge>{step.Message ? <p><bdi>{step.Message}</bdi></p> : null}</li>)}</ol> : null}
      </Callout> : null}
    </FormSection>
  );
}

/** Writes a new rule or changes one. */
export default function RuleEditor({ rule, names, onClose, onSaved }: { rule: Rule | null; names: Names; onClose: () => void; onSaved: () => void }) {
  const [start] = useState<Wish>(() => (rule ? wishOf(rule) : noRule));
  const [form, setForm] = useState(start);
  const [lists, setLists] = useState<Lists>();
  const [templates, setTemplates] = useState<Wish[]>([]);
  const [template, setTemplate] = useState<string | null>(null);
  /* Counts up when a template fills the editor, because each condition remembers how it is asked. */
  const [edition, setEdition] = useState(0);
  const [keys, setKeys] = useState({ conditions: start.Conditions.map((_, at) => at), actions: start.Actions.map((_, at) => at), next: 100 });
  const [problem, setProblem] = useState<{ field?: string | undefined; message: string }>();
  const [isBusy, setBusy] = useState(false);
  const request = useRef<{ content: string; id: string }>(null);
  useEffect(() => {
    const items = (all: readonly { Id: number; Name: string }[]) => all.map(one => ({ value: String(one.Id), text: one.Name }));
    ask<Choices>('Tasks/Choices/List', { ProjectId: null }).then(
      found => setLists({ Projects: items(found.Projects), Teams: items(found.Teams), Categories: items(found.Categories), People: found.People.map(one => ({ value: String(one.UserId), text: one.Name })) }),
      (error: Error) => setProblem({ message: error.message }));
    if (!rule) ask<ServiceResponse & { Templates: Wish[] }>('Tasks/Rule/Templates', {}).then(answer => setTemplates(answer.Templates), () => { /* An empty editor works without them. */ });
  }, [rule]);
  const change = (part: Partial<Wish>) => { setForm(now => ({ ...now, ...part })); setProblem(undefined); };
  const fill = (name: string | null) => {
    setTemplate(name);
    const found = templates.find(one => one.Name === name);
    if (!found) return;
    setForm({ ...noRule, ...wishOf(found), IsOn: true });
    setKeys({ conditions: found.Conditions.map((_, at) => at), actions: found.Actions.map((_, at) => at), next: 100 });
    setEdition(edition + 1);
    setProblem(undefined);
  };
  const save = async () => {
    setBusy(true);
    try {
      const Rule = wishOf(form);
      if (rule) await ask('Tasks/Rule/Save', { RuleId: rule.RuleId, Version: rule.Version, Rule });
      else {
        const content = JSON.stringify(Rule);
        if (request.current?.content !== content) request.current = { content, id: crypto.randomUUID() };
        await ask('Tasks/Rule/Save', { RequestId: request.current.id, Rule });
      }
      showToast(text('Saved'));
      onSaved();
    } catch (error) {
      setProblem({ field: error instanceof Refusal ? error.field : undefined, message: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const errorOf = (field: string) => (problem?.field === field ? problem.message : null);
  const isDirty = JSON.stringify(wishOf(form)) !== JSON.stringify(wishOf(start));
  return (
    <SidePanel open title={rule?.Name ?? text('New')} width="44rem" dirty={isDirty} onClose={onClose} footer={<><CloseButton /><Button variant="main" busy={isBusy} disabled={!lists} onClick={save}>{text('Save')}</Button></>}>
      <div className="host-fields" key={edition}>
        {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem.message}</Callout> : null}
        <FormSection title={text('Rule')}>
          {templates.length ? <Field label={text('Template')} className="lz-wide"><Select placeholder="" items={templates.map(one => ({ value: one.Name, text: one.Name }))} value={template} onChange={fill} /></Field> : null}
          <Field label={text('Name')} required error={errorOf('Name')} className="lz-wide"><TextInput dir="auto" maxLength={100} value={form.Name} onChange={value => change({ Name: value })} /></Field>
          <Field label={text('Trigger')} required error={errorOf('Trigger')}><Select items={itemsOf(names.Triggers)} placeholder="" value={form.Trigger || null} onChange={value => change({ Trigger: value ?? '', ...(value === 'dueSoon' ? { Days: form.Days ?? 1 } : {}) })} /></Field>
          {form.Trigger === 'dueSoon' ? <Field label={text('DaysBefore')} required><NumberInput min={0} max={30} decimals={0} value={form.Days ?? null} onChange={value => change({ Days: value })} /></Field> : null}
        </FormSection>
        {lists ? <>
          <FormSection title={text('Conditions')}>
            <p className="lz-wide lz-soft">{text('ConditionsHint')}</p>
            {form.Conditions.map((condition, at) => <OneCondition key={keys.conditions[at]} condition={condition} at={at} lists={lists} names={names} onChange={next => change({ Conditions: swapped(form.Conditions, at, next) })}
              onRemove={() => { change({ Conditions: without(form.Conditions, at) }); setKeys({ ...keys, conditions: without(keys.conditions, at) }); }} />)}
            <div className="lz-wide"><Button size="sm" icon="plus" onClick={() => { change({ Conditions: [...form.Conditions, { Field: 'priority', Values: [], Not: false }] }); setKeys({ ...keys, conditions: [...keys.conditions, keys.next], next: keys.next + 1 }); }}>{text('AddCondition')}</Button></div>
          </FormSection>
          <FormSection title={text('Actions')}>
            <p className="lz-wide lz-soft">{text('ActionsHint')}</p>
            {form.Actions.map((step, at) => <OneAction key={keys.actions[at]} step={step} at={at} lists={lists} names={names} onChange={next => change({ Actions: swapped(form.Actions, at, next) })}
              onUp={at ? () => { const move = <One,>(all: readonly One[]) => [...all.slice(0, at - 1), all[at]!, all[at - 1]!, ...all.slice(at + 1)]; change({ Actions: move(form.Actions) }); setKeys({ ...keys, actions: move(keys.actions) }); } : undefined}
              onRemove={form.Actions.length > 1 ? () => { change({ Actions: without(form.Actions, at) }); setKeys({ ...keys, actions: without(keys.actions, at) }); } : undefined} />)}
            <div className="lz-wide"><Button size="sm" icon="plus" onClick={() => { change({ Actions: [...form.Actions, noStep('notice')] }); setKeys({ ...keys, actions: [...keys.actions, keys.next], next: keys.next + 1 }); }}>{text('AddAction')}</Button></div>
          </FormSection>
          <Trial rule={form} names={names} />
        </> : <Skeleton shape="record" />}
        <Switch label={text('TurnOn')} hint={text('TurnOnHint')} checked={form.IsOn} onChange={on => change({ IsOn: on })} />
      </div>
    </SidePanel>
  );
}
