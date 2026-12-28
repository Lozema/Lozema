/** @jsxImportSource react */
import { Button, Callout, EmptyState, FilterBar, Icon, MenuButton, Toasts, type MenuEntry } from '@lozema/react';
import { resolveUrl } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ExportMenu, ListQuery, ListViews } from '../../Shared/tools.tsx';
import { useViews } from '../../Shared/useViews.ts';
import type { Shown } from '../../Shared/views.ts';
import { may, newTask, onNewTask, page, type Task } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { number, text as shared } from '../parts.tsx';
import { GROUPS, readFilters, writeFilters, type Filters, type GroupKey } from './filters.ts';
import { text } from './listText.ts';
import QuickFilters from './QuickFilters.tsx';
import { searchFields } from './searchFields.ts';
import type { TasksGrid } from './TasksGrid.tsx';

const own = page.View!;
const fields = searchFields(own);
/* Loaded with the first task that is chosen. */
const ChosenTasks = lazy(() => import('./ChosenTasks.tsx'));
const Look = lazy(async () => ({ default: (await import('../../Shared/ListPanels.tsx')).ListLook }));
const GROUP_NAMES: Record<GroupKey, string> = { status: text('Status'), assignee: text('Assignee'), project: text('Project'), priority: text('Priority'), due: text('Due'), team: text('Team'), milestone: text('Milestone'), tag: text('Tag') };

/** What the grid of the framework tells the tools. */
export interface Heard {
  select: (tasks: Task[]) => void;
  load: (total: number, hasMore: boolean) => void;
  problem: (message: string | null) => void;
}

interface Props {
  grid: TasksGrid;
  onReady: (heard: Heard) => void;
  isArchive: boolean;
  /** The saved view that the page was opened with, and what it shows. */
  view: number | null;
  initial: Filters;
}

/** Everything above the list: the search, the groups, the saved views, the columns and what can be done with the chosen tasks. */
export default function TasksTop({ grid, onReady, isArchive, view: openedView, initial }: Props) {
  const [filters, setFilters] = useState<Filters>(initial);
  const [chosen, setChosen] = useState<Task[]>([]);
  const [hasChosen, setHasChosen] = useState(false);
  const [found, setFound] = useState<{ total: number; hasMore: boolean }>();
  const [problem, setProblem] = useState<string | null>(null);
  const [first, setFirst] = useState({ view: openedView, address: writeFilters({ ...initial, sort: [] }), sort: initial.sort });
  const { view, sort, setSort, keep } = useViews(grid, first, 'task');
  useEffect(() => {
    onReady({ select: tasks => { setChosen(tasks); if (tasks.length) setHasChosen(true); }, load: (total, hasMore) => setFound({ total, hasMore }), problem: setProblem });
  }, [onReady]);
  const reload = useMemo(() => () => void grid.reload(), [grid]);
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
            <ListViews list={isArchive ? 'archive' : 'tasks'} grid={grid} data={own.Views} fields={fields} view={view} shown={{ address: writeFilters({ ...filters, sort: [] }), sort }} tidy={address => writeFilters({ ...readFilters(address), sort: [] })} onView={openView} />
            {grid.isPhone ? null : <MenuButton icon="list" label={filters.group ? text('GroupedBy', GROUP_NAMES[filters.group]) : text('GroupBy')} items={groupItems} />}
            {grid.isPhone ? null : <Suspense><Look grid={grid} title="Title" onlyColumns /></Suspense>}
            {may('Export') ? <ExportMenu service="Tasks/Task/Export" request={() => grid.exportRequest()} grid={grid} about={filters.project ? { EqualityFilter: { ProjectId: Number(filters.project) } } : undefined} total={filters.group ? found?.total ?? 0 : undefined} /> : null}
            {isArchive ? null : <a className="lz-btn lz-btn-icon" href={board} title={text('ToBoard')} aria-label={text('ToBoard')}><Icon name="columns" /></a>}
            {may('Create') && !isArchive ? <PageActions><Button variant="main" icon="plus" onClick={() => newTask(filters.project ? { ProjectId: Number(filters.project) } : {})}>{shared('New')}</Button></PageActions> : null}
          </>
        )}>
        <QuickFilters fields={fields} q={filters.q} project={filters.project} isArchive={isArchive} onChange={change} />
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
