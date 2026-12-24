/** @jsxImportSource react */
import { adaptTree } from '@lozema/bridge/rows';
import { Button, Callout, Combobox, EmptyState, Field, FilterBar, Icon, MenuButton, Select, showToast, Toasts, type MenuEntry } from '@lozema/react';
import { gridPageInit, resolveUrl } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { inPage } from '../../Shared/page.tsx';
import { ListQuery, ListViews } from '../../Shared/tools.tsx';
import { useViews } from '../../Shared/useViews.ts';
import { openingOf, type Shown } from '../../Shared/views.ts';
import { everybody, may, newTask, onNewTask, page, type Task } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { number, text as shared } from '../parts.tsx';
import { GROUPS, readFilters, searchFields, valueIn, withValue, writeFilters, type Filters, type GroupKey } from './filters.ts';
import { keepLayout, onLayoutLost, TasksGrid, text } from './TasksGrid.tsx';

const own = page.View!;
const isArchive = document.querySelector<HTMLElement>('.host-screen')!.dataset['list'] === 'archive';
const listName = isArchive ? 'archive' : 'tasks';
const fields = searchFields(own);
const opened = openingOf(location.search, own.Views, 'task');
const initial = { ...readFilters(opened.address), ...(opened.sort.length ? { sort: opened.sort } : {}) };
const names = new Map<number, string>();
const mayWrite = !isArchive && (may('EditOwn') || may('EditTeam') || may('EditProject') || may('All'));
/* Loaded with the first task that is chosen. */
const ChosenTasks = lazy(() => import('./ChosenTasks.tsx'));
const ColumnsMenu = lazy(() => import('./ColumnsMenu.tsx'));

/** Set by React below. The grid of the framework calls them. */
const heard: { select?: (tasks: Task[]) => void; load?: (total: number, hasMore: boolean) => void; problem?: (message: string | null) => void } = {};
const grid = new TasksGrid({ element: '#list', filters: initial, isArchive, names, onSelect: tasks => heard.select?.(tasks), onLoad: (total, hasMore) => heard.load?.(total, hasMore), onProblem: message => heard.problem?.(message) });
grid.prepare(initial, initial.sort);
gridPageInit(grid);
if (!grid.isPhone) adaptTree(grid);
/* Loaded beside the list, which does not wait for it. */
if (mayWrite && !grid.isPhone) void Promise.all([import('./writeTasks.ts'), may('Assign') ? everybody() : []]).then(([{ writeTasks }, people]) => {
  for (const person of people) names.set(person.UserId, person.Name);
  writeTasks(grid, people, () => grid.reload());
});

const optionsOf = (field: string) => fields.find(one => one.id === field)!.options!.map(({ value, text: name }) => ({ value, text: name }));
const GROUP_NAMES: Record<GroupKey, string> = { status: text('Status'), assignee: text('Assignee'), project: text('Project'), priority: text('Priority'), due: text('Due'), team: text('Team'), milestone: text('Milestone'), tag: text('Tag') };
const projects = own.Projects.map(project => ({ value: String(project.Id), text: project.Name, detail: project.Code }));

function TasksTop() {
  const [filters, setFilters] = useState<Filters>(initial);
  const [chosen, setChosen] = useState<Task[]>([]);
  const [hasChosen, setHasChosen] = useState(false);
  const [found, setFound] = useState<{ total: number; hasMore: boolean }>();
  const [problem, setProblem] = useState<string | null>(null);
  const [first, setFirst] = useState({ view: opened.view, address: writeFilters({ ...initial, sort: [] }), sort: initial.sort });
  const { view, sort, setSort, keep } = useViews(grid, first, 'task');
  useEffect(() => {
    heard.select = tasks => { setChosen(tasks); if (tasks.length) setHasChosen(true); };
    heard.load = (total, hasMore) => setFound({ total, hasMore });
    heard.problem = setProblem;
    onLayoutLost(() => showToast(text('NotKept'), { tone: 'warning' }));
  }, []);
  const reload = useMemo(() => () => void grid.reload(), []);
  useEffect(() => onNewTask(reload), [reload]);
  /* The order comes from the headers of the table and stands in the address with the rest. */
  const keepOrder = useEffectEvent((order: readonly string[]) => keep(writeFilters({ ...filters, sort: order })));
  useEffect(() => { keepOrder(sort); }, [sort]);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, sort, ...part };
    setFilters(next);
    if (part.sort) { setSort(part.sort); grid.prepare(next, part.sort); }
    keep(writeFilters(next));
    grid.filterBy(next);
  };
  const openView = (id: number | null, shown?: Shown) => {
    if (!shown) return keep(writeFilters({ ...filters, sort }), id);
    const next = { ...readFilters(shown.address), sort: shown.sort };
    setFirst({ view: id, address: shown.address, sort: shown.sort });
    setFilters(next);
    setSort(shown.sort);
    grid.prepare(next, shown.sort);
    keep(writeFilters(next), id);
    return grid.filterBy(next);
  };
  const clear = () => change({ q: '', project: null, group: null, sort: [] });
  const quick = (field: string, label: string, all: string) => (
    <Field label={label}><Select items={optionsOf(field)} value={valueIn(filters.q, field, fields)} placeholder={all} onChange={value => change({ q: withValue(filters.q, field, value, fields) })} /></Field>
  );
  const groupItems: MenuEntry[] = [null, ...GROUPS].map(group => ({ text: group ? GROUP_NAMES[group] : text('NoGroups'), checked: filters.group === group, choice: 'one', onSelect: () => change({ group }) }));
  const isUsual = !filters.q && !filters.project && !filters.group && !sort.length;
  const result = found ? text(found.hasMore ? 'FoundMore' : 'Found', number(found.total)) : undefined;
  const board = `${resolveUrl('~/tasks/board')}${writeFilters({ ...filters, group: null, sort: [] })}`;
  return (
    <>
      <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={text('SearchHint')} onChange={({ q }) => change({ q })} />} result={result}
        count={isUsual ? 0 : [filters.project, filters.group, sort.length].filter(Boolean).length + (filters.q ? 1 : 0)}
        onClear={clear} tools={(
          <>
            {result ? <span className="lz-muted task-found">{result}</span> : null}
            <ListViews list={listName} data={own.Views} fields={fields} view={view} shown={{ address: writeFilters({ ...filters, sort: [] }), sort }} tidy={address => writeFilters({ ...readFilters(address), sort: [] })} onView={openView} />
            {grid.isPhone ? null : <MenuButton icon="list" label={filters.group ? text('GroupedBy', GROUP_NAMES[filters.group]) : text('GroupBy')} items={groupItems} />}
            {grid.isPhone || isArchive ? null : <Suspense><ColumnsMenu grid={grid} onUsual={() => { keepLayout(null); setTimeout(() => location.reload(), 900); }} /></Suspense>}
            {may('Export') ? <ExportMenu service="Tasks/Task/Export" request={() => grid.exportRequest()} /> : null}
            {isArchive ? null : <a className="lz-btn lz-btn-icon" href={board} title={text('ToBoard')} aria-label={text('ToBoard')}><Icon name="columns" /></a>}
            {may('Create') && !isArchive ? <Button variant="main" icon="plus" onClick={() => newTask(filters.project ? { ProjectId: Number(filters.project) } : {})}>{shared('New')}</Button> : null}
          </>
        )}>
        <Field label={text('Project')}><Combobox items={projects} value={filters.project} placeholder={text('AllProjects')} onChange={project => change({ project })} /></Field>
        {quick('status', text('Status'), text('AllStatuses'))}
        {quick('assignee', text('Assignee'), text('Everyone'))}
        {isArchive ? null : quick('due', text('Due'), text('AnyDay'))}
      </FilterBar>
      {problem ? <Callout tone="danger" title={text('NotRead')} announce actions={<Button size="sm" onClick={reload}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found?.total === 0 && !problem ? (
        <div className="task-none">
          {isUsual ? <EmptyState kind="noData" title={text(isArchive ? 'NothingArchived' : 'Nothing')} text={text(isArchive ? 'NothingArchivedText' : 'NothingText')} />
            : <EmptyState kind="noResults" action={<Button onClick={clear}>{text('ClearSearch')}</Button>} />}
        </div>
      ) : null}
      {hasChosen ? <Suspense><ChosenTasks tasks={chosen} isArchive={isArchive} onKeep={ids => grid.choose(ids)} onDone={reload} /></Suspense> : null}
      <OpenTask onChanged={reload} />
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<TasksTop />));
