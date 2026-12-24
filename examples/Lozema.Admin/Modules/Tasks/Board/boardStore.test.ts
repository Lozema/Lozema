import { expect, test, vi } from 'vitest';
import type { State, Task, WorkflowStatus } from '../client.ts';
import { cellOf, type BoardAnswer } from './boardState.ts';
import { BoardStore, type BoardServer } from './boardStore.ts';

const CONFLICT = new Error('conflict');
const STATUSES = (['todo', 'active', 'done'] as State[]).map((Category, index) => ({ StatusId: index + 1, Category, ArabicName: Category, Tone: 'neutral' }) as WorkflowStatus);

/** A server that keeps tasks, and answers only when it is told to. */
function make({ refuse }: { refuse?: Error } = {}) {
  const tasks = new Map([1, 2, 3].map(id => [id, { TaskId: id, Title: `T${id}`, Version: 1, StatusId: 1, State: 'todo' as State, Priority: 'normal' } as Task]));
  const order = [1, 2, 3];
  const calls: string[] = [];
  const next = (task: Task) => STATUSES.filter(one => one.StatusId !== task.StatusId);
  const write = (id: number, version: number, entity: Partial<Task>) => {
    const task = tasks.get(id)!;
    if (refuse) throw refuse;
    if (version !== task.Version) throw CONFLICT;
    tasks.set(id, { ...task, ...entity, State: STATUSES.find(one => one.StatusId === (entity.StatusId ?? task.StatusId))!.Category, Version: version + 1 });
  };
  const server: BoardServer = {
    read: vi.fn(async (): Promise<BoardAnswer> => ({
      Columns: STATUSES.map(one => ({ Group: { Key: one.Category, Name: one.Category, Count: order.filter(id => tasks.get(id)!.State === one.Category).length } })),
      Cells: STATUSES.map(one => { const TaskIds = order.filter(id => tasks.get(id)!.State === one.Category); return { Column: one.Category, Count: TaskIds.length, TaskIds }; }), Entities: [...tasks.values()],
    })),
    more: async () => ({ TaskIds: [], Entities: [] }),
    update: async (id, version, entity) => { calls.push(`update ${id} v${version}`); write(id, version, entity); },
    move: async ({ TaskId, StatusId, Version, AfterId, BeforeId }) => {
      calls.push(`move ${TaskId}${StatusId ? ` to ${StatusId} v${Version}` : ''}${AfterId ? ` after ${AfterId}` : ''}${BeforeId ? ` before ${BeforeId}` : ''}`);
      if (StatusId) write(TaskId, Version!, { StatusId });
    },
    task: async id => tasks.get(id)!,
    next, isConflict: error => error === CONFLICT,
  };
  const told: [number, unknown][] = [];
  const store = new BoardStore(server, (task, reason) => told.push([task.TaskId, reason]));
  const ids = (column: string) => cellOf(store.state().board!, column, '').ids;
  return { store, server, tasks, calls, told, ids, open: () => store.show({ by: 'status', lanes: null, project: null }, {}) };
}
const settled = (reads: number, server: BoardServer) => vi.waitFor(() => expect(server.read).toHaveBeenCalledTimes(reads));

test('a move shows at once, and the board is read anew after the last answer', async () => {
  const { store, server, ids, calls, open } = make();
  await open();
  expect(store.move(1, { column: 'done', lane: '', index: 0 })).toBe(true);
  expect(store.move(2, { column: 'done', lane: '', index: 1 })).toBe(true);
  expect([ids('todo'), ids('done')]).toEqual([[3], [1, 2]]);
  await settled(2, server);
  expect(calls).toEqual(['move 1 to 3 v1', 'move 2 to 3 v1 after 1']);
});

test('a card that is refused goes back to its place, and the page hears why', async () => {
  const full = new Error('The column is full');
  const { store, server, ids, told, open } = make({ refuse: full });
  await open();
  store.move(2, { column: 'done', lane: '', index: 0 });
  expect(ids('todo')).toEqual([1, 3]);
  await settled(2, server);
  expect(told).toEqual([[2, full]]);
  expect([ids('todo'), ids('done')]).toEqual([[1, 2, 3], []]);
});

test('somebody else changed another field: both changes stand', async () => {
  const { store, server, tasks, told, open } = make();
  await open();
  tasks.set(1, { ...tasks.get(1)!, Title: 'New', Version: 5 });
  store.move(1, { column: 'done', lane: '', index: 0 });
  await settled(2, server);
  expect(told).toEqual([]);
  expect(tasks.get(1)).toMatchObject({ Title: 'New', State: 'done' });
});

test('somebody else moved the card first: theirs stands, and nothing is written over', async () => {
  const { store, server, tasks, told, ids, open } = make();
  await open();
  tasks.set(1, { ...tasks.get(1)!, StatusId: 2, State: 'active', Version: 2 });
  store.move(1, { column: 'done', lane: '', index: 0 });
  await settled(2, server);
  expect(told).toEqual([[1, CONFLICT]]);
  await vi.waitFor(() => expect(ids('active')).toEqual([1]));
  expect(tasks.get(1)!.State).toBe('active');
});

test('the same card twice in a row: the second one knows the version of the first', async () => {
  const { store, server, calls, told, tasks, open } = make();
  await open();
  store.move(1, { column: 'active', lane: '', index: 0 });
  store.move(1, { column: 'done', lane: '', index: 0 });
  await settled(2, server);
  expect(told).toEqual([]);
  expect(calls).toEqual(['move 1 to 2 v1', 'move 1 to 3 v2']);
  expect(tasks.get(1)!.State).toBe('done');
});

test('an answer from before a move does not bring the card back, and nothing moves under a card that is held', async () => {
  const { store, server, tasks, ids, open } = make();
  await open();
  const old = store.reload();
  store.move(1, { column: 'done', lane: '', index: 0 });
  await old;
  expect(ids('done')).toEqual([1]);
  await settled(3, server);
  await vi.waitFor(() => expect(store.state().board!.tasks.get(1)!.Version).toBe(2));
  store.hold(true);
  tasks.set(3, { ...tasks.get(3)!, StatusId: 2, State: 'active' });
  await store.reload();
  expect(ids('todo')).toEqual([2, 3]);
  store.hold(false);
  expect(ids('todo')).toEqual([2]);
});
