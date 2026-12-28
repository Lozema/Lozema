/** @jsxImportSource react */
import { Button, Callout, Combobox, EmptyState, Field, Toasts, useAddress } from '@lozema/react';
import type { ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ask, inPage } from '../../Shared/page.tsx';
import { may, newTask } from '../client.ts';
import { text as shared } from '../parts.tsx';
import { Waiting } from './Waiting.tsx';
import { text } from './words.ts';

/* Asked for at once, together with the projects: the page is there before both. */
const plan = import('./Plan.tsx');
const Plan = lazy(() => plan);

interface Project { ProjectId: number; Code: string; Name: string }

function Timeline() {
  const [address, choose] = useAddress('project');
  const [projects, setProjects] = useState<Project[]>();
  const [problem, setProblem] = useState<string>();
  const [asked, setAsked] = useState(0);
  useEffect(() => {
    ask<ListResponse<Project>>('Tasks/Project/List', { Sort: ['Name'], Take: 1000 }).then(answer => { setProjects(answer.Entities ?? []); setProblem(undefined); }, (error: Error) => setProblem(error.message || text('NotLoaded')));
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new count means that somebody asks again
  }, [asked]);
  const project = Number(address) || projects?.[0]?.ProjectId;
  return (
    <>
      <div className="task-tools">
        <div className="task-filters">
          {projects?.length ? <Field label={text('Project')}><Combobox items={projects.map(one => ({ value: String(one.ProjectId), text: one.Name, detail: one.Code }))} value={project ? String(project) : null} onChange={value => { if (value) choose(value); }} /></Field> : null}
        </div>
        {project && may('Create') ? <PageActions><Button variant="main" icon="plus" onClick={() => newTask({ ProjectId: project })}>{shared('New')}</Button></PageActions> : null}
      </div>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setAsked(asked + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {project ? <Suspense fallback={<Waiting />}><Plan key={project} project={project} /></Suspense> : projects ? <EmptyState kind="noData" title={text('NoProject')} text={text('NoProjectText')} /> : problem ? null : <Waiting />}
      <Toasts />
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<Timeline />));
