/** @jsxImportSource react */
import { Badge, Button, Callout, Checkbox, Combobox, ErrorSummary, Field, IconButton, showToast, SidePanel, Skeleton, TextInput, type ComboItem, type FormError } from '@lozema/react';
import { resolveUrl, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, Refusal, zone } from '../../Shared/page.tsx';
import { everybody, may, nameOf } from '../client.ts';
import { number, text as shared } from '../parts.tsx';
import { field, text, type Team, type TeamMember } from './teams.ts';

interface Work { Members: { UserId: number; Name: string; IsLead: boolean; Open: number; Overdue: number }[]; Open: number; Overdue: number; WithOthers: number }
interface Project { ProjectId: number; Name: string }
interface Form { ArabicName: string; EnglishName: string; Note: string; IsActive: boolean; Members: TeamMember[] }
const idOf = (name: string) => `team-${name}`;
const formOf = (team?: Team): Form => ({ ArabicName: team?.ArabicName ?? '', EnglishName: team?.EnglishName ?? '', Note: team?.Note ?? '', IsActive: team ? team.IsActive === 1 : true, Members: (team?.Members ?? []).map(({ UserId, IsLead }) => ({ UserId, IsLead })) });

/** Who works on what, in the order of the names. It counts work and never compares people. */
function Reading({ team, work, projects }: { team: Team; work: Work; projects: readonly Project[] }) {
  return (
    <>
      {team.Note ? <p><bdi>{team.Note}</bdi></p> : null}
      <section aria-label={text('OpenWork')}>
        <h3 className="task-label">{text('OpenWork')}</h3>
        <p className="lz-muted">{text('WorkText', number(work.Open), number(work.Overdue))}</p>
        {work.Members.length ? <ul className="task-brief">{work.Members.map(one => (
          <li key={one.UserId}>
            <span><bdi>{one.Name}</bdi> {one.IsLead ? <Badge tone="info">{text('Lead')}</Badge> : null}</span>
            <span className="task-state"><span>{text('OpenOf', number(one.Open))}</span>{one.Overdue ? <span className="task-late">{text('OverdueOf', number(one.Overdue))}</span> : null}</span>
          </li>
        ))}</ul> : <p>{text('NoMembers')}</p>}
        {work.WithOthers ? <p className="lz-muted">{text('WithOthers', number(work.WithOthers))}</p> : null}
      </section>
      <section aria-label={text('Projects')}>
        <h3 className="task-label">{text('Projects')}</h3>
        {projects.length ? <ul className="task-brief">{projects.map(one => <li key={one.ProjectId}><a href={resolveUrl(`~/tasks/projects/${one.ProjectId}`)}><bdi>{one.Name}</bdi></a></li>)}</ul> : <p>{text('NoProjects')}</p>}
      </section>
    </>
  );
}

/** One team: its open work and projects, and for whoever keeps the teams its members. Without an id it adds one. */
export default function TeamPanel({ id, onSaved, onClose }: { id: number | null; onSaved: () => void; onClose: () => void }) {
  const [found, setFound] = useState<{ team: Team; work: Work; projects: Project[] }>();
  const [form, setForm] = useState<Form>(formOf);
  const [isEditing, setEditing] = useState(id === null);
  const [people, setPeople] = useState<ComboItem[]>([]);
  const [problem, setProblem] = useState<string>();
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (id === null) return undefined;
    let isWanted = true;
    Promise.all([
      ask<ServiceResponse & { Entity: Team }>('Tasks/Team/Retrieve', { TeamId: id }),
      ask<ServiceResponse & { Work: Work }>('Tasks/Team/Work', { TeamId: id, TimeZone: zone }),
      ask<ListResponse<Project>>('Tasks/Project/List', { Filter: { TeamId: id }, Take: 100 }),
    ]).then(([{ Entity: team }, { Work: work }, { Entities: projects = [] }]) => {
      if (!isWanted) return;
      setFound({ team, work, projects });
      setForm(formOf(team));
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [id, turn]);
  useEffect(() => { if (isEditing) everybody().then(all => setPeople(all.map(one => ({ value: String(one.UserId), text: one.Name }))), (error: Error) => setErrors([{ message: error.message }])); }, [isEditing]);

  const isDirty = isEditing && JSON.stringify(form) !== JSON.stringify(formOf(found?.team));
  const change = (part: Partial<Form>) => setForm(now => ({ ...now, ...part }));
  const fail = (...all: FormError[]) => { setErrors(all); setAttempt(count => count + 1); };
  const errorOf = (name: string) => errors.find(error => error.fieldId === idOf(name))?.message;
  const save = async () => {
    if (!form.ArabicName.trim()) return fail({ fieldId: idOf('ArabicName'), message: text('Needed', field('ArabicName')) });
    setBusy(true);
    try {
      await ask('Tasks/Team/Save', { ...(id === null ? {} : { TeamId: id, Version: found!.team.Version }), Entity: { ...form, IsActive: form.IsActive ? 1 : 0 } });
      showToast(text('Saved'));
      onSaved();
      onClose();
    } catch (error) {
      const name = error instanceof Refusal && error.field && error.field in form ? idOf(error.field) : undefined;
      fail({ message: (error as Error).message, fieldId: name });
      setBusy(false);
    }
  };
  const names = new Map([...(found?.team.Members ?? []).map(one => [one.UserId, one.Name ?? ''] as const), ...people.map(one => [Number(one.value), one.text] as const)]);
  const footer = isEditing ? <Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button> : found && may('Teams') ? <Button icon="edit" onClick={() => setEditing(true)}>{text('Edit')}</Button> : undefined;
  return (
    <SidePanel open title={found ? nameOf(found.team) : text(id === null ? 'New' : 'Team')} dirty={isDirty} onClose={onClose} footer={footer}>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      <div className="host-fields">
        {id !== null && !found ? problem ? null : <Skeleton shape="record" /> : !isEditing ? <Reading {...found!} /> : (
          <>
            <ErrorSummary errors={errors} attempt={attempt} />
            <Field id={idOf('ArabicName')} label={field('ArabicName')} required error={errorOf('ArabicName')}><TextInput lang="ar" dir="rtl" maxLength={100} value={form.ArabicName} onChange={ArabicName => change({ ArabicName })} /></Field>
            <Field id={idOf('EnglishName')} label={field('EnglishName')} error={errorOf('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={form.EnglishName} onChange={EnglishName => change({ EnglishName })} /></Field>
            <Field id={idOf('Note')} label={field('Note')} error={errorOf('Note')}><TextInput maxLength={300} value={form.Note} onChange={Note => change({ Note })} /></Field>
            <Checkbox label={field('IsActive')} hint={text('CloseHint')} checked={form.IsActive} onChange={IsActive => change({ IsActive })} />
            <section aria-label={field('Members')} className="project-people" id={idOf('Members')} tabIndex={-1}>
              <h3 className="task-label">{field('Members')}</h3>
              {form.Members.length ? <ul className="task-brief">{form.Members.map(one => {
                const name = names.get(one.UserId) ?? `#${one.UserId}`;
                return (
                  <li key={one.UserId}>
                    <bdi>{name}</bdi>
                    <span className="host-line">
                      <Checkbox label={<>{text('Lead')}<span className="lz-sr">: {name}</span></>} checked={one.IsLead} onChange={IsLead => change({ Members: form.Members.map(other => (other === one ? { ...one, IsLead } : other)) })} />
                      <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', name)} onClick={() => change({ Members: form.Members.filter(other => other !== one) })} />
                    </span>
                  </li>
                );
              })}</ul> : null}
              <Field label={text('AddMember')}><Combobox items={people.filter(item => !form.Members.some(one => String(one.UserId) === item.value))} value={null} onChange={value => { if (value) change({ Members: [...form.Members, { UserId: Number(value), IsLead: false }] }); }} /></Field>
            </section>
          </>
        )}
      </div>
    </SidePanel>
  );
}
