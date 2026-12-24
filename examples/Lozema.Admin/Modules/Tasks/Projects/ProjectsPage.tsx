/** @jsxImportSource react */
import { Button, Callout, EmptyState, Field, FilterBar, Select, Skeleton, Switch, Toasts, useAddress, useFilters } from '@lozema/react';
import type { ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, zone } from '../../Shared/page.tsx';
import { may } from '../client.ts';
import { Facts, number, text as shared } from '../parts.tsx';
import { field, ProjectBadge, ProjectIcon, ProjectProgress, TargetDay, text } from './marks.tsx';
import { addressOf, folders, words, type Folder, type Project, type ProjectStatus } from './projects.ts';

const NewProject = lazy(() => import('./NewProject.tsx'));
const FolderDialog = lazy(() => import('./FolderDialog.tsx'));

const AT_ONCE = 50;
const SORTS = { name: ['Name'], target: ['TargetDate', 'Name'], changed: ['UpdateDate DESC', 'ProjectId DESC'], new: ['ProjectId DESC'] } as const;
type Sort = keyof typeof SORTS;
const START = { q: '', status: '', folder: '', mine: '', archive: '', sort: 'name' };

function ProjectLine({ project }: { project: Project }) {
  return (
    <li data-project={project.ProjectId}>
      <ProjectIcon project={project} />
      <div className="task-what">
        <span className="task-title"><a href={addressOf(project.ProjectId)}><bdi>{project.Name}</bdi></a></span>
        <Facts>
          <span><bdi className="lz-num" dir="ltr">{project.Code}</bdi></span>
          {project.FolderName ? <span><bdi>{project.FolderName}</bdi></span> : null}
          <span><bdi>{project.ManagerName ?? project.OwnerName}</bdi></span>
        </Facts>
      </div>
      <div className="task-state">
        {project.TasksOverdue ? <span className="task-late">{text('OverdueTasks', number(project.TasksOverdue))}</span> : null}
        <TargetDay project={project} />
        <ProjectBadge project={project} />
      </div>
      <ProjectProgress project={project} />
    </li>
  );
}

function Projects() {
  const { values, count, set, clear } = useFilters(START, { resets: [], uncounted: ['q', 'sort'] });
  const [found, setFound] = useState<{ asked: string; projects: Project[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const [groups, setGroups] = useState<Folder[]>([]);
  const [take, setTake] = useState(AT_ONCE);
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<'new' | 'folders' | null>(null);
  /* The page of templates leads here with one that is chosen already. */
  const [template, setTemplate] = useAddress('template');
  const load = useCallback(() => setTurn(now => now + 1), []);
  const { q, status, folder, mine, archive, sort } = values;
  useEffect(() => {
    let isWanted = true;
    const EqualityFilter = { ...(status ? { Status: status } : {}), ...(folder ? { FolderId: Number(folder) } : {}) };
    const request = { ContainsText: q, EqualityFilter, Filter: { Mine: mine !== '' }, Archived: archive !== '', Sort: SORTS[sort in SORTS ? sort as Sort : 'name'], Take: take, TimeZone: zone };
    ask<ListResponse<Project>>('Tasks/Project/List', request).then(({ Entities: projects = [], TotalCount: total = 0 }) => {
      if (!isWanted) return;
      setFound({ asked: q, projects, total });
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [q, status, folder, mine, archive, sort, take, turn]);
  /* Without the folders the list still works, so their failure needs no message. */
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  useEffect(() => { folders.list().then(setGroups, () => {}); }, [turn]);

  /* A personal project needs only the right to add tasks. */
  const mayAdd = may('Projects') || may('Create') || may('All');
  const mayGroup = may('Projects') || may('All');
  const add = mayAdd ? <Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('New')}</Button> : null;
  const isNarrowed = q !== '' || count > 0;
  const change = (part: Partial<typeof START>) => { setTake(AT_ONCE); set(part); };
  return (
    <>
      <div className="task-tools">
        {add}
        {mayGroup ? <Button onClick={() => setOpened('folders')}>{text('Folders')}</Button> : null}
      </div>
      <FilterBar search={q} onSearch={value => change({ q: value })} placeholder={text('Find')} count={count} onClear={() => { setTake(AT_ONCE); clear(); }} result={found ? text('Found', number(found.total)) : undefined}
        tools={<Field label={text('Sort')}><Select required value={sort} items={[{ value: 'name', text: field('Name') }, { value: 'target', text: field('TargetDate') }, { value: 'changed', text: text('LastChanged') }, { value: 'new', text: text('Newest') }]} onChange={value => change({ sort: value ?? 'name' })} /></Field>}>
        <Field label={field('Status')}><Select value={status || null} placeholder={text('Any')} items={(Object.keys(words.Statuses) as ProjectStatus[]).map(value => ({ value, text: words.Statuses[value] }))} onChange={value => change({ status: value ?? '' })} /></Field>
        {groups.length ? <Field label={field('FolderId')}><Select value={folder || null} placeholder={text('Any')} items={groups.map(one => ({ value: String(one.FolderId), text: one.Name }))} onChange={value => change({ folder: value ?? '' })} /></Field> : null}
        <Switch label={text('Mine')} checked={mine !== ''} onChange={isOn => change({ mine: isOn ? '1' : '' })} />
        <Switch label={text('InArchive')} checked={archive !== ''} onChange={isOn => change({ archive: isOn ? '1' : '' })} />
      </FilterBar>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found ? found.projects.length ? <ul className="task-list project-list">{found.projects.map(project => <ProjectLine key={project.ProjectId} project={project} />)}</ul>
        : isNarrowed ? <EmptyState kind="noResults" action={<Button onClick={clear}>{text('ClearFilters')}</Button>} /> : <EmptyState kind="noData" title={text('None')} text={text(mayAdd ? 'NoneText' : 'NoneForReader')} action={add} />
        : problem ? null : <div aria-busy="true" className="task-loading">{[1, 2, 3, 4, 5].map(one => <Skeleton key={one} />)}</div>}
      {found && found.projects.length < found.total ? <Button onClick={() => setTake(take + AT_ONCE)}>{shared('More')}</Button> : null}
      <Suspense>
        {opened === 'new' || (template && mayAdd) ? <NewProject startsWith={template} folders={groups} onClose={() => { setOpened(null); setTemplate(null); }} /> : null}
        {opened === 'folders' ? <FolderDialog folders={groups} onChanged={setGroups} onClose={() => { setOpened(null); load(); }} /> : null}
      </Suspense>
      <Toasts />
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<Projects />));
