import { expect, test } from 'vitest';
import type { Task } from '../client.ts';
import { groupLines, lineOf, treeLines, type GroupsAnswer } from './lines.ts';

const task = (TaskId: number, more: Partial<Task> = {}) => ({ TaskId, Title: `T${TaskId}`, ...more }) as Task;
const answer = (more: Partial<GroupsAnswer>): GroupsAnswer => ({ Groups: [], Places: [], Entities: [], TotalCount: 0, Skip: 0, Take: 10, ...more });
const group = (Key: string, Count: number) => ({ Key, Name: Key, Count });

test('subtasks stand below their task, each level further in', () => {
  const lines = treeLines([task(1), task(2)], new Map([[1, [task(3)]], [3, [task(4)]]]));
  expect(lines.map(line => [line.TaskId, line['_indent']])).toEqual([[1, 0], [3, 1], [4, 2], [2, 0]]);
});

test('a task with two tags stands in both groups under a key of its own', () => {
  const lines = groupLines(answer({ Groups: [group('a', 1), group('b', 1)], Places: [{ Group: 'a', TaskId: 1 }, { Group: 'b', TaskId: 1 }], Entities: [task(1)], TotalCount: 2 }), new Set());
  expect(lines.map(line => line.Line)).toEqual(['group|a', 'a|1', 'group|b', 'b|1']);
});

test('a group that goes on from the page before has its heading again, and later groups wait for their page', () => {
  const given = answer({ Groups: [group('a', 3), group('b', 5), group('c', 9)], Places: [{ Group: 'b', TaskId: 1 }, { Group: 'b', TaskId: 2 }], Entities: [task(1), task(2)], TotalCount: 17, Skip: 4, Take: 2 });
  expect(groupLines(given, new Set()).map(line => line.Line)).toEqual(['group|b', 'b|1', 'b|2']);
});

test('a folded group keeps its heading and its count, also at the end of the last page', () => {
  const given = answer({ Groups: [group('a', 2), group('b', 5)], Places: [{ Group: 'a', TaskId: 1 }, { Group: 'a', TaskId: 2 }], Entities: [task(1), task(2)], TotalCount: 2, Take: 2 });
  const lines = groupLines(given, new Set(['b']));
  expect(lines.map(line => line.Line)).toEqual(['group|a', 'a|1', 'a|2', 'group|b']);
  expect(lines.at(-1)).toMatchObject({ isFolded: true, Group: { Count: 5 } });
});

test('dates lose their empty hour', () => {
  expect(lineOf(task(1, { DueDate: '2026-12-24T00:00:00.000', StartDate: '2026-12-20T00:00:00.000' }))).toMatchObject({ DueDate: '2026-12-24', storedDue: '2026-12-24', StartDate: '2026-12-20' });
});
