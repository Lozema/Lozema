/** @jsxImportSource react */
import { Button, Callout, EmptyState, showToast, Skeleton, Toasts } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, Refusal, zone } from '../../Shared/page.tsx';
import { useViews } from '../../Shared/tools.tsx';
import { openingOf, type Shown } from '../../Shared/views.ts';
import { nextStatuses, onNewTask, page, type Task } from '../client.ts';
import { keepLayout } from '../List/keepLayout.ts';
import { text as listText } from '../List/listText.ts';
import { OpenTask } from '../openTask.tsx';
import { number, text as shared } from '../parts.tsx';
import { readLayout, writeLayout, type BoardLayout } from './boardLayout.ts';
import type { BoardAnswer, MoreAnswer } from './boardState.ts';
import { BoardStore } from './boardStore.ts';
import { text } from './boardText.ts';
import { NO_BOARD_FILTERS, readBoardFilters, writeBoardFilters, type BoardFilters } from './filters.ts';

/* On its way with the page, which shows the tools meanwhile. */
const boardCards = import('./BoardCards.tsx');
const BoardCards = lazy(() => boardCards);
/* The tools too. The page shows them when they are complete, so that nothing jumps, see Shared/tools.tsx. */
const boardTools = import('./BoardTools.tsx');
const BoardTools = lazy(() => boardTools);
const own = page.View!;
const opened = openingOf(location.search, own.Views, 'task');
const initial = readBoardFilters(opened.address);
const CONFLICT = 'ConcurrencyConflict';
/* Somebody who comes back to the page after a while sees what others did. */
const OLD_MS = 30_000;

/* Nothing here stops the pointer: the next card can be taken while the last one is saved. The store sends one change after the other. */
const store = new BoardStore({
  read: question => ask<ServiceResponse & BoardAnswer>('Tasks/Board/Read', question, false),
  more: question => ask<ServiceResponse & MoreAnswer>('Tasks/Board/More', question, false),
  update: (TaskId, Version, Entity) => ask('Tasks/Task/Update', { TaskId, Version, Entity }, false),
  move: Move => ask('Tasks/Task/Move', { Move }, false),
  task: async TaskId => (await ask<ServiceResponse & { Entity: Task }>('Tasks/Task/Retrieve', { TaskId }, false)).Entity,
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

const reload = () => void store.reload();

function BoardTop() {
  const { board, problem, isLoading } = useSyncExternalStore(store.subscribe, store.state);
  const [filters, setFilters] = useState(initial);
  const [layout, setLayout] = useState(() => readLayout(own.Layout, Object.keys(own.Facts)));
  const [first, setFirst] = useState({ view: opened.view, address: writeBoardFilters(initial), sort: [] as readonly string[] });
  const { view, keep } = useViews(NO_ORDER, first, 'task');
  const division = useMemo(() => ({ by: filters.by, lanes: filters.lanes, project: filters.project }), [filters]);
  useEffect(() => { void store.show(division, questionOf(filters, layout.days)); }, [division, filters, layout.days]);
  useEffect(() => onNewTask(reload), []);
  useEffect(() => {
    let left = Date.now();
    const onVisible = () => { if (document.hidden) left = Date.now(); else if (Date.now() - left > OLD_MS) reload(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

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

  const total = board?.columns.reduce((sum, one) => sum + one.group.Count, 0) ?? 0;
  const result = board ? listText('Found', number(total)) : undefined;
  const count = [filters.q, filters.project, filters.lanes, filters.by !== 'status'].filter(Boolean).length;
  return (
    <>
      <div className="host-above">
        <Suspense fallback={<div className="host-waiting" />}><BoardTools filters={filters} view={view} layout={layout} division={division} columns={board?.columns.map(one => one.group) ?? []} result={result} count={count} onChange={change} onClear={clear} onView={openView} onLayout={arrange} /></Suspense>
        {problem ? <Callout tone="danger" title={listText('NotRead')} announce actions={<Button size="sm" onClick={reload}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
        {board?.leftOut ? <Callout tone="warning" title={text('LeftOut', number(board.leftOut))}>{text('LeftOutText')}</Callout> : null}
      </div>
      <div className="task-board-place" data-compact={layout.compact || undefined} aria-busy={isLoading}>
        {board && !problem && (board.columns.length === 0 || (total === 0 && count > 0 && filters.q)) ? (
          <div className="task-none">{count ? <EmptyState kind="noResults" action={<Button onClick={clear}>{listText('ClearSearch')}</Button>} /> : <EmptyState kind="noData" title={listText('Nothing')} text={listText('NothingText')} />}</div>
        ) : board ? (
          <Suspense fallback={<Skeleton shape="card" count={4} />}><BoardCards store={store} board={board} filters={filters} division={division} layout={layout} onLayout={arrange} /></Suspense>
        ) : problem ? null : <Skeleton shape="card" count={4} />}
      </div>
      <OpenTask onChanged={reload} />
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('board')!).render(inPage(<BoardTop />));
