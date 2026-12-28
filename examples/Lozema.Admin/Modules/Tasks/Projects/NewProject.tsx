/** @jsxImportSource react */
import { Button, Checkbox, DatePicker, ErrorSummary, Field, Select, SidePanel, TextInput, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { may } from '../client.ts';
import { field, text } from './marks.tsx';
import { addressOf, codeFrom, words, type Folder, type Project, type ProjectVisibility } from './projects.ts';

interface Template { TemplateId: number; Kind: 'task' | 'project'; Name: string }
const idOf = (name: string) => `new-project-${name}`;

/** A new project: an empty one, one from a template, or with `from` a copy. Everything else is on its page, where this leads. */
export default function NewProject({ folders, from, startsWith = null, onClose }: { folders: readonly Folder[]; from?: Project; startsWith?: string | null; onClose: () => void }) {
  const mayShare = may('Projects') || may('All');
  const start = { Name: from ? text('CopyOf', from.Name) : '', Code: '', FolderId: from?.FolderId ? String(from.FolderId) : null as string | null, StartDate: null as string | null, TargetDate: null as string | null };
  const [form, setForm] = useState(start);
  const [isCodeOwn, setCodeOwn] = useState(false);
  const [visibility, setVisibility] = useState<ProjectVisibility | null>(from || startsWith ? null : mayShare ? 'private' : 'personal');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [template, setTemplate] = useState(startsWith);
  const [withTasks, setWithTasks] = useState(true);
  const [withPeople, setWithPeople] = useState(true);
  const [wrong, setWrong] = useState<readonly string[]>([]);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  /* The same for every try, so that a lost answer makes no second project. A changed form is another request. */
  const [request, setRequest] = useState<{ body: string; id: string }>();
  useEffect(() => { if (!from) ask<ServiceResponse & { Templates: Template[] }>('Tasks/Template/List', {}).then(({ Templates }) => setTemplates(Templates.filter(one => one.Kind === 'project')), () => {}); }, [from]);

  const change = (part: Partial<typeof start>) => setForm(now => ({ ...now, ...part }));
  const fail = (...found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const errorOf = (name: string) => errors.find(error => error.fieldId === idOf(name))?.message;
  const isDirty = JSON.stringify(form) !== JSON.stringify(start) || template !== startsWith;
  const save = async () => {
    const missing = [
      ...(['Name', 'Code'] as const).filter(name => !form[name].trim()).map(name => ({ fieldId: idOf(name), message: text('Needed', field(name)) })),
      ...wrong.map(name => ({ fieldId: idOf(name), message: text('NotReadable', field(name)) })),
    ];
    if (missing.length) return fail(...missing);
    setBusy(true);
    const Entity = { Name: form.Name, Code: form.Code, ...(form.FolderId ? { FolderId: Number(form.FolderId) } : {}), ...(form.TargetDate ? { TargetDate: form.TargetDate } : {}), ...(visibility ? { Visibility: visibility } : {}) };
    const starts = form.StartDate ? { StartDate: form.StartDate } : {};
    const [service, body] = from ? ['Project/Copy', { ProjectId: from.ProjectId, Entity: { ...Entity, ...starts }, WithTasks: withTasks, WithPeople: withPeople }] as const
      : template ? ['Template/Use', { TemplateId: Number(template), Project: Entity, ...starts }] as const : ['Project/Create', { Entity: { ...Entity, ...starts } }] as const;
    const written = JSON.stringify([service, body]);
    const id = request?.body === written ? request.id : crypto.randomUUID();
    setRequest({ body: written, id });
    try {
      const answer = await ask<ServiceResponse & { ProjectId?: number; Id?: number; PeopleLeftOut?: number }>(`Tasks/${service}`, { RequestId: id, ...body });
      /* The page of the project says it, because this one goes away. */
      window.location.assign(addressOf((answer.ProjectId ?? answer.Id)!) + (answer.PeopleLeftOut ? `?left=${answer.PeopleLeftOut}` : ''));
    } catch (error) {
      const name = error instanceof Refusal && error.field && (error.field in form || error.field === 'Visibility') ? error.field : undefined;
      fail({ message: (error as Error).message, fieldId: name && idOf(name) });
      setBusy(false);
    }
  };
  const chosen = templates.find(one => String(one.TemplateId) === template);
  const date = (name: 'StartDate' | 'TargetDate', hint?: string) => (
    <Field id={idOf(name)} label={field(name)} hint={hint} error={errorOf(name)}><DatePicker value={form[name]} onChange={(value, problem) => { change({ [name]: value }); setWrong(now => (problem ? [...new Set([...now, name])] : now.filter(one => one !== name))); }} /></Field>
  );
  return (
    <SidePanel open title={from ? text('CopyOne', from.Name) : text('New')} dirty={isDirty && !isBusy} onClose={onClose} footer={<Button variant="main" busy={isBusy} onClick={save}>{text(from ? 'Copy' : 'Add')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        {templates.length ? <Field label={text('StartFrom')} hint={chosen ? text('FromTemplateHint') : undefined}><Select value={template} placeholder={text('Empty')} items={templates.map(one => ({ value: String(one.TemplateId), text: one.Name }))} onChange={value => { setTemplate(value); setVisibility(value ? null : mayShare ? 'private' : 'personal'); }} /></Field> : null}
        <Field id={idOf('Name')} label={field('Name')} required error={errorOf('Name')}><TextInput maxLength={300} value={form.Name} onChange={Name => change({ Name, ...(isCodeOwn ? {} : { Code: codeFrom(Name) }) })} /></Field>
        <Field id={idOf('Code')} label={field('Code')} required hint={text('CodeHint')} error={errorOf('Code')}><TextInput dir="ltr" maxLength={10} autoComplete="off" spellCheck={false} value={form.Code} onChange={Code => { setCodeOwn(Code !== ''); change({ Code: Code.toUpperCase() }); }} /></Field>
        <Field id={idOf('Visibility')} label={field('Visibility')} error={errorOf('Visibility')}><Select<ProjectVisibility> value={visibility} required={!template && !from} placeholder={template || from ? text('AsThere') : undefined}
          items={(Object.keys(words.Visibilities) as ProjectVisibility[]).filter(value => mayShare || value === 'personal').map(value => ({ value, text: words.Visibilities[value] }))} onChange={setVisibility} /></Field>
        {folders.length ? <Field id={idOf('FolderId')} label={field('FolderId')}><Select value={form.FolderId} placeholder={text('NoFolder')} items={folders.map(one => ({ value: String(one.FolderId), text: one.Name }))} onChange={FolderId => change({ FolderId })} /></Field> : null}
        {date('StartDate', from ? text('CopyStartHint') : template ? text('TemplateStartHint') : undefined)}
        {date('TargetDate')}
        {from ? <><Checkbox label={text('WithTasks')} hint={text('WithTasksHint')} checked={withTasks} onChange={setWithTasks} /><Checkbox label={text('WithPeople')} hint={text('WithPeopleHint')} checked={withPeople} onChange={setWithPeople} /></> : null}
      </div>
    </SidePanel>
  );
}
