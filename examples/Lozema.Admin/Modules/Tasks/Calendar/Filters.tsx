/** @jsxImportSource react */
import { Checkbox, Combobox, Field, SegmentedControl } from '@lozema/react';
import type { ListResponse, ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { page, type Person } from '../client.ts';
import { refused } from '../usePart.ts';
import { text } from './words.ts';

interface Choice { Id: number; Name: string }
interface Project { ProjectId: number; Code: string; Name: string }
interface Choices { Teams: Choice[]; People: Person[] }

/** Whose tasks the calendar shows, and of which project and team. */
export default function Filters({ onReady, who, project, team, withDone, onWho, onProject, onTeam, onDone }: { onReady: () => void; who: string; project: number | undefined; team: number | undefined; withDone: boolean; onWho: (who: string) => void; onProject: (id: string | null) => void; onTeam: (id: string | null) => void; onDone: (isOn: boolean) => void }) {
  const [choices, setChoices] = useState<Choices>({ Teams: [], People: [] });
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    const choicesCame = ask<ServiceResponse & Choices>('Tasks/Choices/List', {}).then(setChoices, refused);
    /* All that the person may see. The choices of a form hold only those in which they may add. */
    const projectsCame = ask<ListResponse<Project>>('Tasks/Project/List', { Sort: ['Name'], Take: 1000 }).then(answer => setProjects(answer.Entities ?? []), refused);
    /* Also when one was refused: a message says so, and the days are worth seeing without a filter. */
    void Promise.all([choicesCame, projectsCame]).then(onReady);
  }, [onReady]);
  return (
    <div className="task-filters">
      {choices.People.length
        ? <Field label={text('Whose')}><Combobox items={[{ value: 'mine', text: text('Mine') }, { value: 'all', text: text('Everybody') }, ...choices.People.filter(one => one.UserId !== page.Me).map(one => ({ value: String(one.UserId), text: one.Name }))]} value={who} onChange={value => onWho(value ?? 'mine')} /></Field>
        : <SegmentedControl label={text('Whose')} value={who === 'mine' ? 'mine' : 'all'} items={[{ value: 'mine', text: text('Mine') }, { value: 'all', text: text('Everybody') }]} onChange={onWho} />}
      {projects.length ? <Field label={text('Project')}><Combobox clearable placeholder={text('AnyProject')} items={projects.map(one => ({ value: String(one.ProjectId), text: one.Name, detail: one.Code }))} value={project ? String(project) : null} onChange={onProject} /></Field> : null}
      {choices.Teams.length ? <Field label={text('Team')}><Combobox clearable placeholder={text('AnyTeam')} items={choices.Teams.map(one => ({ value: String(one.Id), text: one.Name }))} value={team ? String(team) : null} onChange={onTeam} /></Field> : null}
      <Checkbox label={text('WithDone')} checked={withDone} onChange={onDone} />
    </div>
  );
}
