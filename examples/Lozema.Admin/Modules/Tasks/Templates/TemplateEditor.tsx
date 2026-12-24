/** @jsxImportSource react */
import { Button, Callout, Checkbox, ErrorSummary, Field, FormSection, IconButton, NumberInput, Select, SidePanel, Skeleton, TextInput, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { page, type Priority } from '../client.ts';
import { number, text as shared } from '../parts.tsx';
import { depthOf, withNew, without, type Plan } from './plans.ts';
import { field, text, type Content, type Template } from './templates.ts';

interface Form { Name: string; Note: string; IsShared: boolean; Plans: Plan[] }
const idOf = (name: string) => `template-${name}`;
const plansOf = (content: Content): Plan[] => content.Tasks ?? content.Project?.Tasks ?? [];
const EMPTY: Content = { Tasks: [{ Key: 1, Title: '' }] };

/** The name of a template and the tasks in it. People, files and the rest of a task stay as they were when the template was taken. */
export default function TemplateEditor({ template, mayShare, onSaved, onClose }: { template: Template | null; mayShare: boolean; onSaved: () => void; onClose: () => void }) {
  const [content, setContent] = useState<Content | undefined>(template ? undefined : EMPTY);
  const [form, setForm] = useState<Form>({ Name: template?.Name ?? '', Note: template?.Note ?? '', IsShared: template?.IsShared ?? false, Plans: plansOf(EMPTY) });
  const [saved, setSaved] = useState(form);
  const [problem, setProblem] = useState<string>();
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const [turn, setTurn] = useState(0);
  const [requestId] = useState(() => crypto.randomUUID());
  const id = template?.TemplateId;
  useEffect(() => {
    if (id === undefined) return undefined;
    let isWanted = true;
    ask<ServiceResponse & { Content: Content }>('Tasks/Template/Retrieve', { TemplateId: id }).then(({ Content: found }) => {
      if (!isWanted) return;
      setContent(found);
      setForm(now => ({ ...now, Plans: plansOf(found) }));
      setSaved(now => ({ ...now, Plans: plansOf(found) }));
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [id, turn]);

  const isDirty = JSON.stringify(form) !== JSON.stringify(saved);
  const change = (part: Partial<Form>) => setForm(now => ({ ...now, ...part }));
  const plan = (key: number, part: Partial<Plan>) => change({ Plans: form.Plans.map(one => (one.Key === key ? { ...one, ...part } : one)) });
  const fail = (...all: FormError[]) => { setErrors(all); setAttempt(count => count + 1); };
  const errorOf = (name: string) => errors.find(error => error.fieldId === idOf(name))?.message;
  const save = async () => {
    const wrong: FormError[] = [...(form.Name.trim() ? [] : [{ fieldId: idOf('Name'), message: text('NameNeeded') }]), ...form.Plans.filter(one => !one.Title.trim()).slice(0, 1).map(one => ({ fieldId: idOf(`task-${one.Key}`), message: text('TaskNeedsTitle') }))];
    if (wrong.length) return fail(...wrong);
    setBusy(true);
    const isSame = JSON.stringify(form.Plans) === JSON.stringify(saved.Plans);
    const Content = content!.Project ? { Project: { ...content!.Project, Tasks: form.Plans } } : { Tasks: form.Plans };
    const Entity = { Name: form.Name, Note: form.Note, ...(form.IsShared === saved.IsShared && template ? {} : { IsShared: form.IsShared }), ...(isSame && template ? {} : { Content }) };
    try {
      await (template ? ask('Tasks/Template/Update', { TemplateId: template.TemplateId, Version: template.Version, Entity }) : ask('Tasks/Template/Create', { RequestId: requestId, Entity: { Kind: 'task', ...Entity } }));
      return onSaved();
    } catch (error) {
      const name = error instanceof Refusal && error.field && ['Name', 'Note', 'IsShared'].includes(error.field) ? idOf(error.field) : undefined;
      fail({ message: (error as Error).message, fieldId: name });
      setBusy(false);
    }
  };
  const sections = content?.Project?.Sections ?? [];
  const isOne = !content?.Project;
  return (
    <SidePanel open width="44rem" title={template ? text('EditOne', template.Name) : text('New')} dirty={isDirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!isDirty || !content} onClick={save}>{text('Save')}</Button>}>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id={idOf('Name')} label={field('Name')} required error={errorOf('Name')}><TextInput maxLength={100} value={form.Name} onChange={Name => change({ Name })} /></Field>
        <Field id={idOf('Note')} label={field('Note')} error={errorOf('Note')}><TextInput maxLength={300} value={form.Note} onChange={Note => change({ Note })} /></Field>
        {mayShare || form.IsShared ? <Checkbox id={idOf('IsShared')} label={text('Share')} hint={text(template && !template.MayShare ? 'StaysOwn' : 'ShareHint')} disabled={!mayShare || (template !== null && !template.MayShare)} checked={form.IsShared} onChange={IsShared => change({ IsShared })} /> : null}
        <FormSection title={text('Tasks')} description={text('TasksHint')}>
          <div className="lz-wide">
            {content ? <ol className="template-plans">{form.Plans.map((one, at) => {
              const called = one.Title || text('Unnamed');
              const depth = depthOf(form.Plans, one);
              return (
                <li key={one.Key} data-depth={Math.min(depth, 4)}>
                  <Field id={idOf(`task-${one.Key}`)} label={isOne && at === 0 ? text('MainTask') : text('TaskAt', number(at + 1))} required error={errorOf(`task-${one.Key}`)}><TextInput maxLength={300} value={one.Title} onChange={Title => plan(one.Key, { Title })} /></Field>
                  <Field label={text('DueAfter')}><NumberInput aria-label={text('DueAfterOf', called)} decimals={0} min={-3650} max={3650} value={one.DueDay ?? null} onChange={value => plan(one.Key, { DueDay: value ?? undefined })} /></Field>
                  <Field label={shared('SetPriority')}><Select<Priority> required aria-label={text('PriorityOf', called)} value={one.Priority ?? 'none'} items={(Object.keys(page.Priorities) as Priority[]).map(value => ({ value, text: page.Priorities[value] }))} onChange={value => value && plan(one.Key, { Priority: value })} /></Field>
                  {sections.length ? <Field label={text('Section')}><Select aria-label={text('SectionOf', called)} value={one.SectionKey === undefined ? null : String(one.SectionKey)} placeholder={text('NoSection')} items={sections.map(section => ({ value: String(section.Key), text: section.Name }))} onChange={value => plan(one.Key, { SectionKey: value ? Number(value) : undefined })} /></Field> : null}
                  <span className="host-line">
                    {depth < 4 ? <IconButton size="sm" variant="quiet" icon="plus" label={text('AddUnder', called)} onClick={() => change({ Plans: withNew(form.Plans, '', one.Key) })} /> : null}
                    {isOne && at === 0 ? null : <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', called)} onClick={() => change({ Plans: without(form.Plans, one.Key) })} />}
                  </span>
                </li>
              );
            })}</ol> : problem ? null : <Skeleton shape="record" />}
            {content ? <Button size="sm" icon="plus" onClick={() => change({ Plans: withNew(form.Plans, '', isOne ? form.Plans[0]!.Key : undefined) })}>{text(isOne ? 'AddSubtask' : 'AddTask')}</Button> : null}
          </div>
        </FormSection>
      </div>
    </SidePanel>
  );
}
