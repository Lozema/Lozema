import type { Task, Tone } from '../client.ts';

/** TaskGroup of the server. */
export interface TaskGroup { Key: string; Name: string; Tone?: Tone; State?: string; Count: number }
/** TaskGroupsResponse of the server. */
export interface GroupsAnswer { Groups: TaskGroup[]; Places: { Group: string; TaskId: number }[]; Entities: Task[]; TotalCount: number; Skip: number; Take: number }

/** A row of the table: a task, or the heading of a group. */
export interface Line extends Partial<Task> {
  Line: string;
  Group?: TaskGroup;
  isFolded?: boolean;
  /** How far a subtask stands in. The tree of the bridge reads it. */
  _indent: number;
  /** The day that is stored. A day that was typed over it has no hour. */
  storedDue?: string | undefined;
}
export const isTask = (line: Line | undefined): line is Line & Task => line?.TaskId !== undefined;

const day = (value: string | undefined) => value?.slice(0, 10);
/* A task with two tags stands in two groups, so its number alone is no key. */
export const lineOf = (task: Task, indent = 0, group = ''): Line => {
  const { StartDate, DueDate, ...rest } = task;
  const [start, due] = [day(StartDate), day(DueDate)];
  return { ...rest, ...(start ? { StartDate: start } : {}), ...(due ? { DueDate: due, storedDue: due } : {}), Line: group ? `${group}|${task.TaskId}` : String(task.TaskId), _indent: indent };
};

/** The rows of one page of groups: a heading above the tasks of each group, also when the group goes on from the page before, and one for each folded group in its place. */
export function groupLines({ Groups, Places, Entities, TotalCount, Skip, Take }: GroupsAnswer, folded: ReadonlySet<string>): Line[] {
  const tasks = new Map(Entities.map(task => [task.TaskId, task]));
  const end = Skip + Take;
  const isLast = end >= TotalCount;
  let before = 0;
  return Groups.flatMap(group => {
    const isFolded = folded.has(group.Key);
    const from = before;
    if (!isFolded) before += group.Count;
    const isHere = isFolded ? from >= Skip && (from < end || isLast) : from < end && before > Skip;
    if (!isHere) return [];
    const heading: Line = { Line: `group|${group.Key}`, Group: group, isFolded, _indent: 0 };
    return [heading, ...(isFolded ? [] : Places.filter(place => place.Group === group.Key).flatMap(place => { const task = tasks.get(place.TaskId); return task ? [lineOf(task, 0, group.Key)] : []; }))];
  });
}

/** The rows with the subtasks of those that are open below them. */
export function treeLines(tasks: readonly Task[], subtasks: ReadonlyMap<number, readonly Task[]>, indent = 0): Line[] {
  return tasks.flatMap(task => [lineOf(task, indent), ...treeLines(subtasks.get(task.TaskId) ?? [], subtasks, indent + 1)]);
}
