import type { Priority, State, Task, WorkflowStatus } from '../client.ts';
import type { TaskGroup } from '../List/lines.ts';

/** TaskColumnLimit of the server. */
export interface Limit { StatusId: number; Most: number; Refuses?: boolean; Used?: number }
export interface Count { All: number; Done?: number }
export type Facts = Readonly<Record<string, Readonly<Record<string, Count>>>>;
/** TaskCardsResponse of the server, which leaves out an empty text and a zero. */
export interface CardsAnswer { Entities: Task[]; Facts?: Facts }
export interface BoardAnswer extends CardsAnswer {
  Columns: { Group: TaskGroup; Limit?: Limit }[];
  Lanes?: TaskGroup[];
  LeftOut?: number;
  Cells: { Column?: string; Lane?: string; Count?: number; TaskIds?: number[] }[];
  MayLimit?: boolean;
}
export interface MoreAnswer extends CardsAnswer { TaskIds: number[] }

export type ColumnsBy = 'status' | 'assignee';
export type LanesBy = 'assignee' | 'priority' | 'project';
/** What the board is divided by. With one project the columns are the statuses of its workflow. */
export interface Division { by: ColumnsBy; lanes: LanesBy | null; project: string | null }

export interface Cell { count: number; ids: readonly number[] }
export interface Board {
  columns: readonly { group: TaskGroup; limit?: Limit | undefined }[];
  /** Null for a board without lanes. */
  lanes: readonly TaskGroup[] | null;
  cells: ReadonlyMap<string, Cell>;
  tasks: ReadonlyMap<number, Task>;
  facts: Facts;
  leftOut: number;
  mayLimit: boolean;
}
/** Where a card stands. `index` counts the other cards of the cell only. */
export interface Place { column: string; lane: string; index: number }

const keyOf = (column: string, lane: string) => `${column}|${lane}`;
const NONE: Cell = { count: 0, ids: [] };
export const cellOf = (board: Board, column: string, lane: string): Cell => board.cells.get(keyOf(column, lane)) ?? NONE;
const group = (one: TaskGroup): TaskGroup => ({ ...one, Key: one.Key ?? '', Count: one.Count ?? 0 });

export const readBoard = ({ Columns, Lanes, Cells, Entities, Facts: facts = {}, LeftOut = 0, MayLimit = false }: BoardAnswer): Board => ({
  columns: Columns.map(({ Group, Limit }) => ({ group: group(Group), limit: Limit })),
  lanes: Lanes?.map(group) ?? null,
  cells: new Map(Cells.map(({ Column = '', Lane = '', Count = 0, TaskIds = [] }) => [keyOf(Column, Lane), { count: Count, ids: TaskIds }])),
  tasks: new Map(Entities.map(task => [task.TaskId, task])),
  facts, leftOut: LeftOut, mayLimit: MayLimit,
});

/** The next cards of a cell behind those that are there. One that came by another way meanwhile is not shown twice. */
export function withMore(board: Board, column: string, lane: string, { TaskIds, Entities, Facts: facts = {} }: MoreAnswer): Board {
  const cell = cellOf(board, column, lane);
  const known = new Set([...board.cells.values()].flatMap(one => one.ids));
  const ids = [...cell.ids, ...TaskIds.filter(id => !known.has(id))];
  return {
    ...board,
    cells: new Map(board.cells).set(keyOf(column, lane), { count: TaskIds.length ? Math.max(cell.count, ids.length) : ids.length, ids }),
    tasks: new Map([...board.tasks, ...Entities.map(task => [task.TaskId, task] as const)]),
    facts: Object.fromEntries([...new Set([...Object.keys(board.facts), ...Object.keys(facts)])].map(key => [key, { ...board.facts[key], ...facts[key] }])),
  };
}

export function placeOf(board: Board, id: number): Place | null {
  for (const [key, { ids }] of board.cells) {
    const index = ids.indexOf(id);
    /* The key of a column is a number or a word, so the first line ends it. */
    if (index >= 0) return { column: key.slice(0, key.indexOf('|')), lane: key.slice(key.indexOf('|') + 1), index };
  }
  return null;
}

/** The card beside which it stands there, for the server. Nothing for the only card that is loaded. */
export function besideOf(board: Board, id: number, { column, lane, index }: Place): { AfterId?: number; BeforeId?: number } {
  const others = cellOf(board, column, lane).ids.filter(one => one !== id);
  const above = others[index - 1];
  if (above !== undefined) return { AfterId: above };
  return others.length ? { BeforeId: others[0]! } : {};
}

const counted = <Group extends TaskGroup>(one: Group, from: string, to: string): Group => (from === to || (one.Key !== from && one.Key !== to) ? one : { ...one, Count: one.Count + (one.Key === to ? 1 : -1) });

/** The board with the card in its new place, and with what that changes in the task. */
export function moved(board: Board, id: number, to: Place, changed: Partial<Task> = {}): Board {
  const from = placeOf(board, id);
  if (!from) return board;
  const cells = new Map(board.cells);
  const old = cellOf(board, from.column, from.lane);
  cells.set(keyOf(from.column, from.lane), { count: old.count - 1, ids: old.ids.filter(one => one !== id) });
  const next = cells.get(keyOf(to.column, to.lane)) ?? NONE;
  cells.set(keyOf(to.column, to.lane), { count: next.count + 1, ids: next.ids.toSpliced(to.index, 0, id) });
  return {
    ...board, cells,
    columns: board.columns.map(one => ({ ...one, group: counted(one.group, from.column, to.column), limit: one.limit && from.column !== to.column ? { ...one.limit, Used: (one.limit.Used ?? 0) + (one.group.Key === to.column ? 1 : one.group.Key === from.column ? -1 : 0) } : one.limit })),
    lanes: board.lanes?.map(one => counted(one, from.lane, to.lane)) ?? null,
    tasks: new Map(board.tasks).set(id, { ...board.tasks.get(id)!, ...changed }),
  };
}

/** What a card writes when it comes to a place. `null` empties a field. */
export interface Wish { StatusId?: number; AssigneeId?: number | null; Priority?: Priority }
export type Answer = { wish: Wish } | { refused: 'NoStep' | 'OtherProject' };

const personOf = (key: string) => (key ? Number(key) : null);
/** The status of a workflow that stands for a column: that status itself on the board of a project, or else one that means the same. */
export const statusIn = (statuses: readonly WorkflowStatus[], column: string, isProject: boolean): WorkflowStatus | undefined => {
  if (isProject) return statuses.find(status => String(status.StatusId) === column);
  const same = statuses.filter(status => status.Category === (column as State));
  return same.find(status => status.IsDefault) ?? same[0];
};

/**
 * What changes in a task between two places. The board knows the steps of the workflow and refuses at once what the server would refuse.
 * @param next The statuses that the task can go to from its own.
 */
export function wishOf({ by, lanes, project }: Division, from: Place, to: Place, next: readonly WorkflowStatus[]): Answer {
  const wish: Wish = {};
  if (from.lane !== to.lane) {
    /* Another project has another workflow, other people and sections, so that is a decision of its own and no drop. */
    if (lanes === 'project') return { refused: 'OtherProject' };
    if (lanes === 'assignee') wish.AssigneeId = personOf(to.lane);
    if (lanes === 'priority') wish.Priority = to.lane as Priority;
  }
  if (from.column !== to.column) {
    if (by === 'assignee') wish.AssigneeId = personOf(to.column);
    else {
      const status = statusIn(next, to.column, project !== null);
      if (!status) return { refused: 'NoStep' };
      wish.StatusId = status.StatusId;
    }
  }
  return { wish };
}
