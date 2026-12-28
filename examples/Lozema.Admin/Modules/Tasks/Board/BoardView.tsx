/** @jsxImportSource react */
import type { MenuEntry } from '@lozema/react';
import { Kanban, type KanbanColumn, type KanbanFolded, type KanbanSpot } from '@lozema/react/kanban';
import { useCallback, useMemo } from 'react';
import type { Task } from '../client.ts';
import type { TaskGroup } from '../List/lines.ts';
import { keyIn, toggled, type BoardLayout } from './boardLayout.ts';
import { cellOf, type Board, type Count, type Division, type Limit } from './boardState.ts';
import type { BoardStore } from './boardStore.ts';
import { text } from './boardText.ts';
import { CardHead, CardMore } from './Card.tsx';

export interface BoardViewProps {
  store: BoardStore;
  board: Board;
  division: Division;
  layout: BoardLayout;
  onLayout: (part: Partial<BoardLayout>) => void;
  /** Everything in the menu of a card that does not move it. */
  menuOf: (task: Task) => MenuEntry[];
  /** Null where nobody may add a card. */
  onAdd: ((title: string, place: KanbanSpot) => Promise<number | null>) | null;
  onLimit: (column: TaskGroup, limit: Limit | undefined) => void;
  onProblem: (error: unknown) => void;
}
const NO_COUNTS = {};
const LONGEST_TITLE = 300;
const idOf = (task: Task) => String(task.TaskId);
const titleOf = (task: Task) => task.Title;
const addressOf = (task: Task) => `?task=${task.TaskId}`;
const mayEdit = (task: Task) => Boolean(task.MayEdit);

/** The tasks on the board of the library. What a move means for a task is known to the store. */
export function BoardView({ store, board, division, layout, onLayout, menuOf, onAdd, onLimit, onProblem }: BoardViewProps) {
  const { items, places } = useMemo(() => {
    const cells = [...board.cells].map(([key, { ids }]) => ({ column: key.slice(0, key.indexOf('|')), lane: key.slice(key.indexOf('|') + 1), ids }));
    return { items: cells.flatMap(({ ids }) => ids.map(id => board.tasks.get(id)!)), places: new Map(cells.flatMap(({ column, lane, ids }) => ids.map(id => [id, { column, lane }] as const))) };
  }, [board.cells, board.tasks]);
  const placeOf = useCallback((task: Task) => places.get(task.TaskId)!, [places]);
  const groups = board.columns.filter(({ group }) => !layout.hidden.includes(keyIn(division, 'column', group.Key)));
  const columns: KanbanColumn[] = groups.map(({ group, limit }) => ({ id: group.Key, title: group.Name, tone: group.Tone, count: group.Count, ...(limit ? { limit: limit.Most, used: limit.Used ?? 0 } : {}) }));
  const lanes = board.lanes?.map(lane => ({ id: lane.Key, title: lane.Name, count: lane.Count }));

  const own = { columns: columns.map(one => keyIn(division, 'column', one.id)), lanes: lanes?.map(one => keyIn(division, 'lane', one.id)) ?? [] };
  const folded: KanbanFolded = { columns: columns.filter((_, i) => layout.folded.includes(own.columns[i]!)).map(one => one.id), lanes: lanes?.filter((_, i) => layout.folded.includes(own.lanes[i]!)).map(one => one.id) ?? [] };
  /* What is folded on other boards stays folded. */
  const fold = (next: KanbanFolded) => onLayout({ folded: [...layout.folded.filter(key => !own.columns.includes(key) && !own.lanes.includes(key)), ...next.columns.map(id => keyIn(division, 'column', id)), ...next.lanes.map(id => keyIn(division, 'lane', id))] });

  const countsOf = useCallback((id: number): Readonly<Record<string, Count>> => {
    const found = Object.entries(board.facts).flatMap(([key, of]) => (of[id] ? [[key, of[id]] as const] : []));
    return found.length ? Object.fromEntries(found) : NO_COUNTS;
  }, [board.facts]);
  const above = useCallback((task: Task) => <CardHead task={task} counts={countsOf(task.TaskId)} facts={layout.facts} isCompact={layout.compact} />, [countsOf, layout.facts, layout.compact]);
  const below = useCallback((task: Task) => <CardMore task={task} counts={countsOf(task.TaskId)} facts={layout.facts} isCompact={layout.compact} />, [countsOf, layout.facts, layout.compact]);

  return (
    <Kanban
      label={text('Title')} columns={columns} lanes={lanes} items={items} itemId={idOf} itemTitle={titleOf} itemPlace={placeOf} itemHref={addressOf} above={above} below={below}
      canMove={mayEdit}
      canMoveTo={(task, to) => !('refused' in store.answer(task.TaskId, { ...to, index: 0 }))}
      onMove={(task, { to }) => store.move(task.TaskId, to)}
      /* The store says why. */
      onRefused={(task, to) => store.move(task.TaskId, to)}
      onRename={(task, Title) => store.edit(task.TaskId, { Title })}
      onAdd={onAdd ? async (title, to) => (await onAdd(title, to)) !== null : undefined}
      maxTitle={LONGEST_TITLE}
      itemMenu={menuOf}
      columnMenu={({ id }) => {
        const { group, limit } = groups.find(one => one.group.Key === id)!;
        return [
          { text: text('HideColumn'), icon: 'eye', onSelect: () => onLayout({ hidden: toggled(layout.hidden, keyIn(division, 'column', id)) }) },
          ...(board.mayLimit && division.by === 'status' ? [{ text: text('SetLimit'), icon: 'stop' as const, onSelect: () => onLimit(group, limit) }] : []),
        ];
      }}
      countAt={({ column, lane }) => cellOf(board, column, lane).count}
      onMore={async ({ column, lane }) => { try { await store.more(column, lane); } catch (error) { onProblem(error); } }}
      folded={folded} onFoldedChange={fold}
      onDragChange={isHeld => store.hold(isHeld)}
    />
  );
}
