/** @jsxImportSource react */
import { showToast, type MenuEntry } from '@lozema/react';
import type { KanbanSpot } from '@lozema/react/kanban';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useMemo, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { failed, taskActions, TaskDialogs, taskMenu, type Asking } from '../actions.tsx';
import { may, nextStatuses, page, type Task } from '../client.ts';
import type { TaskGroup } from '../List/lines.ts';
import { text as shared } from '../parts.tsx';
import { keyIn, type BoardLayout } from './boardLayout.ts';
import { cellOf, statusIn, type Board, type Division, type Limit } from './boardState.ts';
import type { BoardStore } from './boardStore.ts';
import { text } from './boardText.ts';
import { BoardView } from './BoardView.tsx';
import type { BoardFilters } from './filters.ts';

const LimitDialog = lazy(() => import('./LimitDialog.tsx'));

interface Props {
  store: BoardStore;
  board: Board;
  filters: BoardFilters;
  division: Division;
  layout: BoardLayout;
  onLayout: (part: Partial<BoardLayout>) => void;
}

/** The cards with what a person can do with them: their menus, new cards and the limits of the columns. */
export default function BoardCards({ store, board, filters, division, layout, onLayout }: Props) {
  const [asking, setAsking] = useState<Asking>(null);
  const [limiting, setLimiting] = useState<{ column: TaskGroup; limit: Limit | undefined } | null>(null);
  const reload = useMemo(() => () => void store.reload(), [store]);

  /* What the column and the lane mean, for a new card. */
  const wishAt = ({ column, lane }: KanbanSpot) => {
    const { by, lanes, project } = filters;
    const [person, laneProject] = [by === 'assignee' ? column : lanes === 'assignee' ? lane : '', project ?? (lanes === 'project' ? lane : '')];
    const workflow = page.Workflows.find(one => (project ? one.Statuses.some(status => String(status.StatusId) === column) : one.IsDefault));
    const status = by === 'status' ? statusIn(workflow?.Statuses ?? [], column, project !== null) : undefined;
    return {
      ...(laneProject ? { ProjectId: Number(laneProject) } : {}), ...(person ? { AssigneeId: Number(person) } : {}), ...(status ? { StatusId: status.StatusId } : {}),
      ...(lanes === 'priority' && lane ? { Priority: lane } : {}),
    };
  };
  const add = async (Title: string, place: KanbanSpot): Promise<number | null> => {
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
    /* The columns are the statuses already, unless one of them is hidden. */
    return filters.by === 'status' && !board.columns.some(({ group }) => layout.hidden.includes(keyIn(division, 'column', group.Key))) ? items.filter(item => !(typeof item === 'object' && 'text' in item && item.text === shared('SetStatus'))) : items;
  };
  return (
    <>
      <BoardView store={store} board={board} division={division} layout={layout} onLayout={onLayout} menuOf={menuOf} onAdd={may('Create') ? add : null} onLimit={(column, limit) => setLimiting({ column, limit })} onProblem={failed} />
      {limiting ? <Suspense><LimitDialog project={Number(filters.project)} {...limiting} onClose={isChanged => { setLimiting(null); if (isChanged) reload(); }} /></Suspense> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
    </>
  );
}
