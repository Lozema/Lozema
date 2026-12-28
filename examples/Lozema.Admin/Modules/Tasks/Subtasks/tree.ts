import type { Priority, State, Task, Tone, Visibility } from '../client.ts';

/** SubtaskNode of the server. */
export interface Subtask {
  TaskId: number;
  /** Missing for the first level. */
  ParentId?: number;
  Level: number;
  Title: string;
  Kind: string;
  StatusId: number;
  StatusName: string;
  StatusTone: Tone;
  State: State;
  Priority: Priority;
  Visibility: Visibility;
  AssigneeId?: number;
  AssigneeName?: string;
  StartDate?: string;
  DueDate?: string;
  DueTime?: string;
  DueAt?: string;
  Version: number;
  MayEdit: boolean;
}

/** For what the lists of tasks share: badges, dates and the menu. The name of the status is already in the language of the reader. */
export const asTask = (one: Subtask) => ({ ...one, StatusArabicName: one.StatusName, StatusEnglishName: one.StatusName }) as unknown as Task;

/** Those that can be seen when some are closed. The tasks come in the order in which they are read. */
export function shown(tasks: readonly Subtask[], closed: ReadonlySet<number>): Subtask[] {
  const hidden = new Set<number>();
  return tasks.filter(task => {
    const isHidden = task.ParentId !== undefined && (hidden.has(task.ParentId) || closed.has(task.ParentId));
    if (isHidden) hidden.add(task.TaskId);
    return !isHidden;
  });
}

/** The ones right before and right after it under the same task. */
export function beside(tasks: readonly Subtask[], task: Subtask): { before: Subtask | undefined; after: Subtask | undefined } {
  const row = tasks.filter(one => one.ParentId === task.ParentId);
  const at = row.findIndex(one => one.TaskId === task.TaskId);
  return { before: row[at - 1], after: row[at + 1] };
}

export const isOpen = (task: Subtask): boolean => task.State !== 'done' && task.State !== 'cancelled';
/** A cancelled one is no work, so it counts neither as done nor as open. */
export function counted(tasks: readonly Subtask[]): { done: number; all: number } {
  const real = tasks.filter(task => task.State !== 'cancelled');
  return { done: real.filter(task => task.State === 'done').length, all: real.length };
}
