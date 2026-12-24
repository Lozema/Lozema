/** @jsxImportSource react */
import { Button, Callout, EmptyState, FilterBar, Icon, MenuButton, PopoverButton, showToast, Skeleton, Toasts, type MenuEntry } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, Refusal, zone } from '../../Shared/page.tsx';
import { ListQuery, ListViews } from '../../Shared/tools.tsx';
import { useViews } from '../../Shared/useViews.ts';
import { openingOf, type Shown } from '../../Shared/views.ts';
import { failed, taskActions, TaskDialogs, taskMenu, type Asking } from '../actions.tsx';
import { may, newTask, nextStatuses, onNewTask, page, type Task } from '../client.ts';
import { writeFilters, NO_FILTERS } from '../List/filters.ts';
import { keepLayout } from '../List/keepLayout.ts';
import { text as listText } from '../List/listText.ts';
import { fields, QuickFilters } from '../List/QuickFilters.tsx';
import type { TaskGroup } from '../List/lines.ts';
import { OpenTask } from '../openTask.tsx';
import { number, text as shared } from '../parts.tsx';
import { readLayout, writeLayout, type BoardLayout } from './boardLayout.ts';
import { cellOf, statusIn, type BoardAnswer, type Limit, type MoreAnswer, type Place } from './boardState.ts';
import { BoardStore } from './boardStore.ts';
import { text } from './boardText.ts';
import { BoardView } from './BoardView.tsx';
import { NO_BOARD_FILTERS, readBoardFilters, writeBoardFilters, type BoardFilters } from './filters.ts';

const BoardSettings = lazy(() => import('./BoardSettings.tsx'));
const LimitDialog = lazy(() => import('./LimitDialog.tsx'));
const own = page.View!;
const opened = openingOf(location.search, own.Views, 'task');
const initial = readBoardFilters(opened.address);
const CONFLICT = 'ConcurrencyConflict';
/* Somebody who comes back to the page after a while sees what others did. */
const OLD_MS = 30_000;

const store = new BoardStore({
  read: question => ask<ServiceResponse & BoardAnswer>('Tasks/Board/Read', question),
  more: question => ask<ServiceResponse & MoreAnswer>('Tasks/Board/More', question),
  update: (TaskId, Version, Entity) => ask('Tasks/Task/Update', { TaskId, Version, Entity }),
  move: Move => ask('Tasks/Task/Move', { Move }),
  task: async TaskId => (await ask<ServiceResponse & { Entity: Task }>('Tasks/Task/Retrieve', { TaskId })).Entity,
  next: nextStatuses,
  isConflict: error => error instanceof Refusal && error.code === CONFLICT,
}, (task, reason) => {
  const why = typeof reason === 'string' ? text(reason) : reason instanceof Refusal && reason.code === CONFLICT ? text('ChangedMeanwhile') : reason.message;
  showToast(text('NotMoved', task.Title, why), { tone: 'danger' });
});

const questionOf = ({ q, project, by, lanes }: BoardFilters, days: number | null) => ({
  ...(q ? { Filter: { Query: q } } : {}), ...(project ? { ProjectId: Number(project) } : {}), Columns: by, ...(lanes ? { Lanes: lanes } : {}), ...(days === null ? {} : { FinishedDays: days }), TimeZone: zone,
});
/** The board has no order of its own to choose. */
const NO_ORDER = { hearOrder: () => {} };
const LANE_NAMES = { assignee: listText('Assignee'), priority: listText('Priority'), project: listText('Project') };

function BoardTop() {
  const { board, problem, isLoading } = useSyncExternalStore(store.subscribe, store.state);
  const [filters, setFilters] = useState(initial);
  const [layout, setLayout] = useState(() => readLayout(own.Layout, Object.keys(own.Facts)));
  const [first, setFirst] = useState({ view: opened.view, address: writeBoardFilters(initial), sort: [] as readonly string[] });
  const [asking, setAsking] = useState<Asking>(null);
  const [limiting, setLimiting] = useState<{ column: TaskGroup; limit: Limit | undefined } | null>(null);
  const { view, keep } = useViews(NO_ORDER, first, 'task');
  const reload = useMemo(() => () => void store.reload(), []);
  const division = useMemo(() => ({ by: filters.by, lanes: filters.lanes, project: filters.project }), [filters]);
  useEffect(() => { void store.show(division, questionOf(filters, layout.days)); }, [division, filters, layout.days]);
  useEffect(() => onNewTask(reload), [reload]);
  useEffect(() => {
    let left = Date.now();
    const onVisible = () => { if (document.hidden) left = Date.now(); else if (Date.now() - left > OLD_MS) reload(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [reload]);

  const change = (part: Partial<BoardFilters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    keep(writeBoardFilters(next));
  };
  const arrange = (part: Partial<BoardLayout>) => {
    const next = { ...layout, ...part };
    setLayout(next);
    keepLayout('board', writeLayout(next), () => showToast(listText('NotKept'), { tone: 'warning' }));
  };
  const openView = (id: number | null, shown?: Shown) => {
    if (!shown) return keep(writeBoardFilters(filters), id);
    const next = readBoardFilters(shown.address);
    setFirst({ view: id, address: shown.address, sort: [] });
    setFilters(next);
    return keep(writeBoardFilters(next), id);
  };
  const clear = () => change(NO_BOARD_FILTERS);

  /* What the column and the lane mean, for a new card. */
  const wishAt = ({ column, lane }: Place) => {
    const { by, lanes, project } = filters;
    const [person, laneProject] = [by === 'assignee' ? column : lanes === 'assignee' ? lane : '', project ?? (lanes === 'project' ? lane : '')];
    const workflow = page.Workflows.find(one => (project ? one.Statuses.some(status => String(status.StatusId) === column) : one.IsDefault));
    const status = by === 'status' ? statusIn(workflow?.Statuses ?? [], column, project !== null) : undefined;
    return {
      ...(laneProject ? { ProjectId: Number(laneProject) } : {}), ...(person ? { AssigneeId: Number(person) } : {}), ...(status ? { StatusId: status.StatusId } : {}),
      ...(lanes === 'priority' && lane ? { Priority: lane } : {}),
    };
  };
  const add = async (Title: string, place: Place): Promise<number | null> => {
    const { ProjectId, StatusId, ...rest } = wishAt(place);
    try {
      /* A project may have a workflow of its own, and then its usual status is the right one until the card is moved. */
      const isOther = filters.lanes === 'project' && !filters.project && StatusId !== undefined;
      const { TaskId } = await ask<ServiceResponse & { TaskId: number }>('Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title, ...rest, ...(ProjectId ? { ProjectId } : {}), ...(StatusId && !isOther ? { StatusId } : {}) } });
      if (isOther) {
        const { Entity: task } = await ask<ServiceResponse & { Entity: Task }>('Tasks/Task/Retrieve', { TaskId });
        const status = statusIn(nextStatuses(task), place.column, false);
        if (status && task.State !== place.column) await ask('Tasks/Task/Move', { Move: { TaskId, StatusId: status.StatusId, Version: task.Version } });
      }
      const top = cellOf(store.state().board!, place.column, place.lane).ids[0];
      if (top) await ask('Tasks/Task/Move', { Move: { TaskId, BeforeId: top } });
      await store.reload();
      if (!store.state().board?.tasks.has(TaskId)) showToast(text('AddedElsewhere', Title));
      return TaskId;
    } catch (error) {
      failed(error);
      reload();
      return null;
    }
  };

  const actions = useMemo(() => taskActions(reload), [reload]);
  const menuOf = (task: Task): MenuEntry[] => {
    const items = taskMenu(task, actions, setAsking);
    /* The columns are the statuses already. */
    return filters.by === 'status' ? items.filter(item => !(typeof item === 'object' && 'text' in item && item.text === shared('SetStatus'))) : items;
  };
  const total = board?.columns.reduce((sum, one) => sum + one.group.Count, 0) ?? 0;
  const result = board ? listText('Found', number(total)) : undefined;
  const count = [filters.q, filters.project, filters.lanes, filters.by !== 'status'].filter(Boolean).length;
  const list = `${resolveUrl('~/tasks/all')}${writeFilters({ ...NO_FILTERS, q: filters.q, project: filters.project })}`;
  const lanes: MenuEntry[] = ([null, 'assignee', 'priority', 'project'] as const).filter(one => one !== filters.by).map(one => ({ text: one ? LANE_NAMES[one] : text('NoLanes'), choice: 'one', checked: filters.lanes === one, onSelect: () => change({ lanes: one }) }));
  const columns: MenuEntry[] = (['status', 'assignee'] as const).map(one => ({ text: listText(one === 'status' ? 'Status' : 'Assignee'), choice: 'one', checked: filters.by === one, onSelect: () => change({ by: one, ...(filters.lanes === one ? { lanes: null } : {}) }) }));
  return (
    <>
      <div className="host-above">
        <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={listText('SearchHint')} onChange={({ q }) => change({ q })} />} result={result} count={count} onClear={clear} tools={(
          <>
            {result ? <span className="lz-muted">{result}</span> : null}
            <ListViews list="board" data={own.Views} fields={fields} view={view} shown={{ address: writeBoardFilters(filters), sort: [] }} tidy={address => writeBoardFilters(readBoardFilters(address))} onView={openView} />
            <MenuButton icon="columns" label={text('ColumnsBy', listText(filters.by === 'status' ? 'Status' : 'Assignee'))} items={columns} />
            <MenuButton icon="list" label={filters.lanes ? text('LanesBy', LANE_NAMES[filters.lanes]) : text('Lanes')} items={lanes} />
            <PopoverButton icon="gear" iconOnly label={text('Settings')}>{() => <Suspense fallback={<Skeleton />}><BoardSettings layout={layout} division={division} columns={board?.columns.map(one => one.group) ?? []} onChange={arrange} /></Suspense>}</PopoverButton>
            <a className="lz-btn lz-btn-icon" href={list} title={listText('ToList')} aria-label={listText('ToList')}><Icon name="list" /></a>
            {may('Create') ? <Button variant="main" icon="plus" onClick={() => newTask(filters.project ? { ProjectId: Number(filters.project) } : {})}>{shared('New')}</Button> : null}
          </>
        )}>
          <QuickFilters hasStatus={filters.by !== 'status'} q={filters.q} project={filters.project} onChange={change} />
        </FilterBar>
        {problem ? <Callout tone="danger" title={listText('NotRead')} announce actions={<Button size="sm" onClick={reload}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
        {board?.leftOut ? <Callout tone="warning" title={text('LeftOut', number(board.leftOut))}>{text('LeftOutText')}</Callout> : null}
      </div>
      <div className="task-board-place" aria-busy={isLoading}>
        {board && !problem && (board.columns.length === 0 || (total === 0 && count > 0 && filters.q)) ? (
          <div className="task-none">{count ? <EmptyState kind="noResults" action={<Button onClick={clear}>{listText('ClearSearch')}</Button>} /> : <EmptyState kind="noData" title={listText('Nothing')} text={listText('NothingText')} />}</div>
        ) : board ? (
          <BoardView store={store} board={board} division={division} layout={layout} onLayout={arrange} menuOf={menuOf} onAdd={may('Create') ? add : null} onLimit={(column, limit) => setLimiting({ column, limit })} onProblem={failed} />
        ) : problem ? null : <Skeleton shape="card" count={4} />}
      </div>
      {limiting ? <Suspense><LimitDialog project={Number(filters.project)} {...limiting} onClose={isChanged => { setLimiting(null); if (isChanged) reload(); }} /></Suspense> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
      <OpenTask onChanged={reload} />
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('board')!).render(inPage(<BoardTop />));
