/** @jsxImportSource react */
import { Button, Callout, ConfirmDialog, MenuButton, showToast, Skeleton, Tabs, Toasts, useAddress, type MenuEntry, type TabItem } from '@lozema/react';
import type { ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, say, zone } from '../../Shared/page.tsx';
import { may, newTask, onNewTask } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { Facts, number, text as shared } from '../parts.tsx';
import { ProjectBadge, ProjectIcon, text } from './marks.tsx';
import { folders, openProject, words, type Folder, type OpenProject, type Project } from './projects.ts';

const About = lazy(() => import('./About.tsx'));
const Tasks = lazy(() => import('./ProjectTasks.tsx'));
const Fields = lazy(() => import('../Fields/OwnFields.tsx'));
const Rule = lazy(() => import('../Subtasks/SubtaskRule.tsx'));
const Files = lazy(() => import('./ProjectFiles.tsx'));
const Activity = lazy(() => import('./ProjectActivity.tsx'));
const EditPanel = lazy(() => import('./EditPanel.tsx'));
const NewProject = lazy(() => import('./NewProject.tsx'));
const KeepTemplate = lazy(() => import('../Templates/KeepTemplate.tsx'));
const OtherWorkflow = lazy(() => import('./OtherWorkflow.tsx'));

const id = words.ProjectId!;
type Opened = 'edit' | 'copy' | 'template' | 'workflow' | 'archive' | null;
/** Of the tasks that the reader sees. The answer for one project has no counts, only the list does. */
export type Counts = Pick<Project, 'Tasks' | 'TasksDone' | 'TasksOverdue' | 'TasksMinutes'>;

function OneProject() {
  const [found, setFound] = useState<OpenProject>();
  const [counts, setCounts] = useState<Counts>({});
  const [problem, setProblem] = useState<string>();
  const [groups, setGroups] = useState<Folder[]>([]);
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<Opened>(null);
  const [tab, setTab] = useAddress('tab');
  const [left, setLeft] = useAddress('left');
  const load = useCallback(() => setTurn(now => now + 1), []);
  useEffect(() => {
    let isWanted = true;
    const read = async () => {
      const project = await openProject(id);
      const { Entities: [row] = [] } = await ask<ListResponse<Project>>('Tasks/Project/List', { EqualityFilter: { ProjectId: id }, Archived: Boolean(project.Entity.ArchivedDate), TimeZone: zone, Take: 1 });
      if (!isWanted) return;
      setFound(project);
      setCounts(row ?? {});
      setProblem(undefined);
    };
    read().catch((error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);
  useEffect(() => onNewTask(load), [load]);
  const name = found?.Entity.Name;
  useEffect(() => { if (name) document.title = name; }, [name]);
  useEffect(() => { if (opened === 'edit' || opened === 'copy') folders.list().then(setGroups, () => {}); }, [opened]);

  const failure = problem ? <Callout tone="danger" title={text('NotOpened')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null;
  if (!found) return failure ?? <Skeleton shape="record" />;
  const { Entity: project, MayManage: mayManage, MayAddTasks: mayAddTasks } = found;
  const isArchived = Boolean(project.ArchivedDate);
  const archive = async (isOn: boolean) => {
    await ask(`Tasks/Project/${isOn ? 'Archive' : 'Restore'}`, { ProjectId: id });
    showToast(text(isOn ? 'WasArchived' : 'WasRestored'));
    setOpened(null);
    load();
  };
  const items: MenuEntry[] = [
    ...(may('Create') || may('Projects') || may('All') ? [{ text: text('CopyProject'), icon: 'copy' as const, onSelect: () => setOpened('copy') }, { text: text('KeepTemplate'), icon: 'file' as const, onSelect: () => setOpened('template') }] : []),
    ...(mayManage && !isArchived ? [{ text: text('OtherWorkflow'), icon: 'refresh' as const, onSelect: () => setOpened('workflow') }, 'separator' as const, { text: shared('Archive'), icon: 'box' as const, onSelect: () => setOpened('archive') }] : []),
    ...(mayManage && isArchived ? ['separator' as const, { text: text('Restore'), icon: 'refresh' as const, onSelect: () => { archive(false).catch((error: Error) => showToast(error.message, { tone: 'danger' })); } }] : []),
  ];
  const wait = <Skeleton shape="record" />;
  const tabs: TabItem[] = [
    { id: 'about', label: text('About'), content: <Suspense fallback={wait}><About project={project} counts={counts} recorded={found.RecordedMinutes} records={found.Records} mayManage={mayManage && !isArchived} onChanged={load} /></Suspense> },
    { id: 'tasks', label: text('Tasks'), count: counts.Tasks || undefined, content: <Suspense fallback={wait}><Tasks project={project} turn={turn} mayAdd={mayAddTasks} onChanged={load} /></Suspense> },
    { id: 'files', label: text('Files'), content: <Suspense fallback={wait}><Files projectId={id} turn={turn} /></Suspense> },
    ...(mayManage && !isArchived ? [{ id: 'fields', label: text('Settings'), content: <Suspense fallback={wait}><Fields projectId={id} kinds={words.FieldKinds} hint={text('FieldsText')} /><section className="setting-part" aria-labelledby="subtask-rule"><h2 id="subtask-rule">{say('Site.SubtaskRule.Title')}</h2><Rule projectId={id} /></section></Suspense> }] : []),
    { id: 'activity', label: text('Activity'), content: <Suspense fallback={wait}><Activity project={project} turn={turn} mayReadChanges={found.MayReadChanges} /></Suspense> },
  ];
  const shown = tabs.some(one => one.id === tab) ? tab! : 'about';
  /* A part is loaded when it is first opened. */
  const lazyTabs = tabs.map(one => (one.id === shown ? one : { ...one, content: null }));
  return (
    <>
      <header className="host-record-head">
        <div className="project-head">
          <ProjectIcon project={project} />
          <div>
            <h1><bdi>{project.Name}</bdi> <ProjectBadge project={project} /></h1>
            <Facts><span><bdi className="lz-num" dir="ltr">{project.Code}</bdi></span>{project.FolderName ? <span><bdi>{project.FolderName}</bdi></span> : null}<span>{words.Visibilities[project.Visibility]}</span></Facts>
          </div>
        </div>
        <div className="host-filter-ends">
          {mayAddTasks ? <Button variant="main" icon="plus" onClick={() => newTask({ ProjectId: id })}>{shared('New')}</Button> : null}
          {mayManage && !isArchived ? <Button icon="edit" onClick={() => setOpened('edit')}>{text('Edit')}</Button> : null}
          {items.length ? <MenuButton label={text('More')} icon="more" iconOnly variant="quiet" items={items} /> : null}
        </div>
      </header>
      {failure}
      {left ? <Callout tone="warning" title={text('PeopleLeftOut', number(Number(left) || 0))} actions={<Button size="sm" onClick={() => setLeft(null)}>{text('Close')}</Button>}>{text('PeopleLeftOutText')}</Callout> : null}
      {isArchived ? <Callout title={text('IsArchived')}>{mayManage ? text('IsArchivedText') : null}</Callout> : null}
      <Tabs label={text('Project')} selected={shown} onSelect={next => setTab(next === 'about' ? null : next)} items={lazyTabs} />
      <OpenTask onChanged={load} />
      <Suspense>
        {opened === 'edit' ? <EditPanel project={project} folders={groups} onSaved={() => { setOpened(null); showToast(text('Saved')); load(); }} onClose={() => setOpened(null)} /> : null}
        {opened === 'copy' ? <NewProject from={project} folders={groups} onClose={() => setOpened(null)} /> : null}
        {opened === 'template' ? <KeepTemplate from={{ ProjectId: id }} name={project.Name} onClose={() => setOpened(null)} /> : null}
        {opened === 'workflow' ? <OtherWorkflow project={project} onSaved={() => { setOpened(null); showToast(text('Saved')); load(); }} onClose={() => setOpened(null)} /> : null}
      </Suspense>
      <ConfirmDialog open={opened === 'archive'} title={text('ArchiveOne', project.Name)} confirmText={shared('Archive')} onCancel={() => setOpened(null)} onConfirm={() => archive(true)}>{text('ArchiveText')}</ConfirmDialog>
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<><OneProject /><Toasts /></>));
