import { expect, test } from 'vitest';
import type { State, Task, WorkflowStatus } from '../client.ts';
import { keyIn, readLayout, writeLayout } from './boardLayout.ts';
import { besideOf, cellOf, moved, placeOf, readBoard, statusIn, wishOf, withMore, type BoardAnswer } from './boardState.ts';
import { readBoardFilters, writeBoardFilters } from './filters.ts';

const task = (TaskId: number) => ({ TaskId, Title: `T${TaskId}`, Version: 1 }) as Task;
const status = (StatusId: number, Category: State, IsDefault = false) => ({ StatusId, Category, IsDefault, ArabicName: Category, Tone: 'neutral', NeedsApproval: false }) as WorkflowStatus;
const answer = (more: Partial<BoardAnswer> = {}): BoardAnswer => ({
  Columns: [{ Group: { Key: 'todo', Name: 'To do', Count: 5 }, Limit: { StatusId: 1, Most: 5, Used: 5 } }, { Group: { Key: 'done', Name: 'Done', Count: 1 } }],
  Cells: [{ Column: 'todo', Count: 5, TaskIds: [1, 2, 3] }, { Column: 'done', Count: 1, TaskIds: [4] }], Entities: [1, 2, 3, 4].map(task), ...more,
});
const ids = (board: ReturnType<typeof readBoard>, column: string, lane = '') => cellOf(board, column, lane).ids;

test('a card goes to its new place, and the counts and the limit go with it', () => {
  const board = readBoard(answer());
  const next = moved(board, 2, { column: 'done', lane: '', index: 1 }, { State: 'done' });
  expect([ids(next, 'todo'), ids(next, 'done')]).toEqual([[1, 3], [4, 2]]);
  expect(next.columns.map(one => one.group.Count)).toEqual([4, 2]);
  expect(next.columns[0]!.limit!.Used).toBe(4);
  expect(next.tasks.get(2)!.State).toBe('done');
  expect(moved(next, 2, { column: 'todo', lane: '', index: 1 }).cells).toEqual(board.cells);
});

test('the server hears which card is above, or which is below at the top', () => {
  const board = readBoard(answer());
  expect(besideOf(board, 1, { column: 'todo', lane: '', index: 1 })).toEqual({ AfterId: 2 });
  expect(besideOf(board, 3, { column: 'todo', lane: '', index: 0 })).toEqual({ BeforeId: 1 });
  expect(besideOf(board, 4, { column: 'done', lane: '', index: 0 })).toEqual({});
  expect(placeOf(board, 3)).toEqual({ column: 'todo', lane: '', index: 2 });
  expect(placeOf(board, 9)).toBeNull();
});

test('the next cards come behind, and one that moved meanwhile is not there twice', () => {
  const more = withMore(readBoard(answer({ Facts: { comments: { 1: { All: 2 } } } })), 'todo', '', { TaskIds: [5, 4, 6], Entities: [5, 4, 6].map(task), Facts: { comments: { 5: { All: 1 } } } });
  expect(ids(more, 'todo')).toEqual([1, 2, 3, 5, 6]);
  expect(more.facts['comments']).toEqual({ 1: { All: 2 }, 5: { All: 1 } });
  /* Nothing more is there, so the count of the server was old. */
  expect(cellOf(withMore(more, 'todo', '', { TaskIds: [], Entities: [] }), 'todo', '').count).toBe(5);
});

const at = (column: string, lane = '') => ({ column, lane, index: 0 });
test('a new place writes what its column and its lane mean', () => {
  const next = [status(2, 'active'), status(3, 'done'), status(4, 'done', true)];
  expect(wishOf({ by: 'status', lanes: 'priority', project: null }, at('todo', 'low'), at('done', 'high'), next)).toEqual({ wish: { StatusId: 4, Priority: 'high' } });
  expect(wishOf({ by: 'status', lanes: null, project: '7' }, at('1'), at('3'), next)).toEqual({ wish: { StatusId: 3 } });
  expect(wishOf({ by: 'assignee', lanes: null, project: null }, at('5'), at(''), next)).toEqual({ wish: { AssigneeId: null } });
  expect(wishOf({ by: 'status', lanes: null, project: null }, at('todo'), at('todo'), next)).toEqual({ wish: {} });
});

test('a step that the workflow does not know and a drop into another project are refused here already', () => {
  expect(wishOf({ by: 'status', lanes: null, project: null }, at('todo'), at('review'), [status(3, 'done')])).toEqual({ refused: 'NoStep' });
  expect(wishOf({ by: 'status', lanes: 'project', project: null }, at('todo', '1'), at('done', '2'), [status(3, 'done')])).toEqual({ refused: 'OtherProject' });
  expect(statusIn([status(3, 'done')], '3', true)?.StatusId).toBe(3);
});

test('the address and the layout read what they wrote, and ignore what they do not know', () => {
  const filters = { q: 'عقد', project: '3', by: 'assignee' as const, lanes: 'priority' as const };
  expect(readBoardFilters(writeBoardFilters(filters))).toEqual(filters);
  expect(readBoardFilters('?by=assignee&lanes=assignee')).toMatchObject({ by: 'assignee', lanes: null });
  const usual = readLayout(undefined, ['comments']);
  expect(usual.facts).toContain('comments');
  expect(readLayout('{broken', ['comments'])).toEqual(usual);
  const own = { ...usual, compact: true, facts: ['number', 'comments'], hidden: ['status:done'], days: null };
  expect(readLayout(writeLayout(own), ['comments'])).toEqual(own);
  expect(readLayout('{"days":5,"facts":["secret"]}', [])).toMatchObject({ days: 14, facts: [] });
  /* The same number is another thing on another board. */
  expect(new Set([keyIn({ by: 'status', lanes: null, project: '1' }, 'column', '4'), keyIn({ by: 'assignee', lanes: null, project: null }, 'column', '4'), keyIn({ by: 'status', lanes: 'assignee', project: null }, 'lane', '4')]).size).toBe(2);
});
