/** @jsxImportSource react */
import { Button, Callout, Combobox, DatePicker, ErrorSummary, Field, FormSection, NumberInput, RadioGroup, Select, SidePanel, Skeleton, TextInput, type ComboItem, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ask, reader, Refusal } from '../../Shared/page.tsx';
import { everybody, page, type Priority } from '../client.ts';
import { changedFields, changesOf, formOf, mergeOver, type FieldName, type ProjectForm } from './form.ts';
import { field, ProjectIcon, text } from './marks.tsx';
import { PartList, RoleList } from './lists.tsx';
import { COLORS, ICONS, openProject, words, type Folder, type Project } from './projects.ts';

const RichTextEditor = lazy(async () => ({ default: (await import('../Page/DescriptionEditor.tsx')).DescriptionEditor }));
const idOf = (name: string) => `project-${name}`;
const pairs = <Value extends string>(names: Record<Value, string>) => (Object.keys(names) as Value[]).map(value => ({ value, text: names[value] }));
/** Somebody who has left stays in the list as long as the project names them. */
const withOld = (items: readonly ComboItem[], old: readonly (ComboItem | null)[]) => [...items, ...old.filter((one): one is ComboItem => one !== null && !items.some(item => item.value === one.value))];

/** Everything about a project that its managers change. Only what differs is sent. */
export default function EditPanel({ project: first, folders, onSaved, onClose }: { project: Project; folders: readonly Folder[]; onSaved: () => void; onClose: () => void }) {
  const [project, setProject] = useState(first);
  const [form, setForm] = useState(() => formOf(first));
  const [people, setPeople] = useState<ComboItem[]>([]);
  const [teams, setTeams] = useState<ComboItem[]>([]);
  const [unread, setUnread] = useState<readonly FieldName[]>([]);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const [conflict, setConflict] = useState<FieldName[] | null>(null);
  useEffect(() => {
    everybody().then(all => setPeople(all.map(one => ({ value: String(one.UserId), text: one.Name }))), (error: Error) => setErrors([{ message: error.message }]));
    ask<ServiceResponse & { Teams: { Id: number; Name: string }[] }>('Tasks/Choices/List', {}).then(({ Teams }) => setTeams(Teams.map(one => ({ value: String(one.Id), text: one.Name }))), (error: Error) => setErrors([{ message: error.message }]));
  }, []);

  const saved = formOf(project);
  const isDirty = unread.length > 0 || changedFields(saved, form).length > 0;
  const change = (part: Partial<ProjectForm>) => setForm(now => ({ ...now, ...part }));
  const typed = (name: FieldName, value: unknown, problem: unknown) => {
    change({ [name]: value });
    setUnread(now => (problem ? [...new Set([...now, name])] : now.filter(one => one !== name)));
  };
  const fail = (...found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const errorOf = (name: FieldName) => errors.find(error => error.fieldId === idOf(name))?.message;
  const save = async () => {
    const wrong: FormError[] = [
      ...(['Name', 'Code'] as const).filter(name => !form[name].trim()).map(name => ({ fieldId: idOf(name), message: text('Needed', field(name)) })),
      ...unread.map(name => ({ fieldId: idOf(name), message: text('NotReadable', field(name)) })),
      ...(['Sections', 'Milestones'] as const).filter(name => form[name].some(one => !one.Name.trim())).map(name => ({ fieldId: idOf(name), message: text('PartNeedsName', field(name)) })),
    ];
    if (wrong.length) return fail(...wrong);
    setBusy(true);
    try {
      await ask('Tasks/Project/Update', { ProjectId: project.ProjectId, Version: project.Version, Entity: changesOf(saved, form) });
      return onSaved();
    } catch (error) {
      if (error instanceof Refusal && error.code === 'ConcurrencyConflict') {
        try {
          const { Entity: now } = await openProject(project.ProjectId);
          const { form: next, both } = mergeOver(saved, form, formOf(now));
          setProject(now);
          setForm(next);
          setConflict(both);
          setErrors([]);
        } catch (second) {
          fail({ message: (second as Error).message });
        }
      } else {
        const name = error instanceof Refusal && error.field && error.field in form ? idOf(error.field) : undefined;
        fail({ message: (error as Error).message, fieldId: name });
      }
      setBusy(false);
    }
  };
  const isPersonal = form.Visibility === 'personal';
  const persons = withOld(people, [{ value: String(project.OwnerId), text: project.OwnerName }, project.ManagerId ? { value: String(project.ManagerId), text: project.ManagerName ?? '' } : null, ...(project.Members ?? []).map(one => ({ value: String(one.UserId), text: one.Name ?? '' }))]);
  const groups = withOld(teams, (project.Teams ?? []).map(one => ({ value: String(one.TeamId), text: one.Name ?? '' })));
  const tags = form.Tags.map(tag => ({ value: tag, text: tag }));
  return (
    <SidePanel open title={text('EditOne', project.Name)} width="44rem" dirty={isDirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        {conflict ? <Callout tone="warning" title={text('Conflict')} announce>{conflict.length ? text('ConflictBoth', conflict.map(field).join(reader.language === 'ar' ? '، ' : ', ')) : text('ConflictMerged')}</Callout> : null}
        <ErrorSummary errors={errors} attempt={attempt} />
        <FormSection title={text('About')}>
          <Field id={idOf('Name')} label={field('Name')} required className="lz-wide" error={errorOf('Name')}><TextInput maxLength={300} value={form.Name} onChange={Name => change({ Name })} /></Field>
          <Field id={idOf('Code')} label={field('Code')} required hint={text('CodeHint')} error={errorOf('Code')}><TextInput dir="ltr" maxLength={10} autoComplete="off" spellCheck={false} value={form.Code} onChange={Code => change({ Code: Code.toUpperCase() })} /></Field>
          <Field id={idOf('FolderId')} label={field('FolderId')} error={errorOf('FolderId')}><Select value={form.FolderId === null ? null : String(form.FolderId)} placeholder={text('NoFolder')} items={folders.map(one => ({ value: String(one.FolderId), text: one.Name }))} onChange={value => change({ FolderId: value ? Number(value) : null })} /></Field>
          <Field id={idOf('Status')} label={field('Status')} error={errorOf('Status')}><Select required value={form.Status} items={pairs(words.Statuses)} onChange={value => value && change({ Status: value })} /></Field>
          <Field id={idOf('Priority')} label={field('Priority')} error={errorOf('Priority')}><Select<Priority> required value={form.Priority} items={pairs(page.Priorities)} onChange={value => value && change({ Priority: value })} /></Field>
          <Field id={idOf('Icon')} label={field('Icon')} error={errorOf('Icon')}><Select required value={form.Icon} items={ICONS.map(value => ({ value, text: text(`Icon${value[0]!.toUpperCase()}${value.slice(1)}`) }))} onChange={value => value && change({ Icon: value })} /></Field>
          <Field id={idOf('Color')} label={field('Color')} group error={errorOf('Color')}><RadioGroup row value={String(form.Color)} items={COLORS.map(value => ({ value: String(value), text: <span className="host-line"><ProjectIcon project={{ Color: value, Icon: form.Icon }} /><span className="lz-sr">{text('ColorOf', String(value))}</span></span> }))} onChange={value => change({ Color: Number(value) })} /></Field>
          <Field id={idOf('Tags')} label={field('Tags')} className="lz-wide" hint={text('TagsHint')} error={errorOf('Tags')}><TextInput value={form.Tags.join(reader.language === 'ar' ? '، ' : ', ')} onChange={value => change({ Tags: value.split(/[,،]/).map((tag, at) => (at ? tag.trimStart() : tag)) })} onBlur={() => change({ Tags: tags.map(one => one.value.trim()).filter(Boolean) })} /></Field>
          <Field id={idOf('Description')} label={field('Description')} className="lz-wide" error={errorOf('Description')}><Suspense fallback={<Skeleton shape="record" />}><RichTextEditor key={project.Version} value={form.Description} onChange={Description => change({ Description })} /></Suspense></Field>
        </FormSection>
        <FormSection title={text('Time')}>
          <Field id={idOf('StartDate')} label={field('StartDate')} error={errorOf('StartDate')}><DatePicker value={form.StartDate} onChange={(value, problem) => typed('StartDate', value, problem)} /></Field>
          <Field id={idOf('TargetDate')} label={field('TargetDate')} error={errorOf('TargetDate')}><DatePicker value={form.TargetDate} onChange={(value, problem) => typed('TargetDate', value, problem)} /></Field>
          <Field id={idOf('EstimatedMinutes')} label={text('EstimateInHours')} error={errorOf('EstimatedMinutes')}><NumberInput min={0} decimals={2} value={form.EstimatedMinutes === null ? null : form.EstimatedMinutes / 60} onChange={(value, problem) => typed('EstimatedMinutes', value === null ? null : Math.round(value * 60), problem)} /></Field>
          <Field id={idOf('ProgressBy')} label={field('ProgressBy')} error={errorOf('ProgressBy')}><Select required value={form.ProgressBy} items={pairs(words.Measures)} onChange={value => value && change({ ProgressBy: value })} /></Field>
          {form.ProgressBy === 'manual' ? <Field id={idOf('Progress')} label={field('Progress')} error={errorOf('Progress')}><NumberInput min={0} max={100} decimals={0} unit="%" value={form.Progress} onChange={(value, problem) => typed('Progress', value ?? 0, problem)} /></Field> : null}
        </FormSection>
        <FormSection title={text('People')}>
          <Field id={idOf('Visibility')} label={field('Visibility')} hint={isPersonal ? text('PersonalHint') : undefined} error={errorOf('Visibility')}><Select required value={form.Visibility} items={pairs(words.Visibilities)} onChange={value => value && change({ Visibility: value })} /></Field>
          <Field id={idOf('OwnerId')} label={field('OwnerId')} error={errorOf('OwnerId')} hint={project.OwnerId !== page.Me ? text('OwnerHint') : undefined}><Combobox items={persons} value={String(form.OwnerId)} disabled={project.OwnerId !== page.Me && !page.Rights.includes('All')} onChange={value => value && change({ OwnerId: Number(value) })} /></Field>
          <Field id={idOf('ManagerId')} label={field('ManagerId')} error={errorOf('ManagerId')}><Combobox clearable items={persons} value={form.ManagerId === null ? null : String(form.ManagerId)} onChange={value => change({ ManagerId: value ? Number(value) : null })} /></Field>
          <div className="lz-wide" id={idOf('Members')} tabIndex={-1}><RoleList title={field('Members')} add={text('AddMember')} items={persons} value={form.Members.map(one => ({ id: one.UserId, role: one.Role }))} onChange={list => change({ Members: list.map(one => ({ UserId: one.id, Role: one.role })) })} /></div>
          <div className="lz-wide" id={idOf('Teams')} tabIndex={-1}><RoleList title={field('Teams')} add={text('AddTeam')} items={groups} value={form.Teams.map(one => ({ id: one.TeamId, role: one.Role }))} onChange={list => change({ Teams: list.map(one => ({ TeamId: one.id, Role: one.role })) })} /></div>
        </FormSection>
        <FormSection title={text('Plan')}>
          <div className="lz-wide" id={idOf('Sections')} tabIndex={-1}><PartList title={field('Sections')} add={text('AddSection')} value={form.Sections} onChange={Sections => change({ Sections })} /></div>
          <div className="lz-wide" id={idOf('Milestones')} tabIndex={-1}><PartList title={field('Milestones')} add={text('AddMilestone')} value={form.Milestones} hasDays onChange={Milestones => change({ Milestones })} /></div>
        </FormSection>
      </div>
    </SidePanel>
  );
}
