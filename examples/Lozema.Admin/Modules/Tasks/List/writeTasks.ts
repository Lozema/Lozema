import { editCells, type List, type RowChange, type RowProblem } from '@lozema/bridge/rows';
import { formatDate } from '@lozema/core';
import type { ServiceResponse } from '@serenity-is/corelib';
import { ask, reader, Refusal, say } from '../../Shared/page.tsx';
import { may, nameOf, nextStatuses, page, workflowOf, type Person, type Priority, type Task } from '../client.ts';
import { isTask, type Line } from './lines.ts';
import { text } from './TasksGrid.tsx';

const LONGEST_TITLE = 300;
const read = async (id: number) => (await ask<ServiceResponse & { Entity: Task }>('Tasks/Task/Retrieve', { TaskId: id })).Entity;

/** Status, person, priority, dates and the name are written in the table, for many tasks at once. Each task is saved on its own, so one that is refused does not hold up the others. */
export function writeTasks(list: List, people: readonly Person[], reload: () => Promise<void>) {
  const shown = (field: string, value: unknown): string => {
    if (value === undefined || value === null) return text('Empty');
    if (field === 'StatusId') { const status = workflowOf({ StatusId: Number(value) })?.Statuses.find(one => one.StatusId === value); return status ? nameOf(status) : String(value); }
    if (field === 'Priority') return page.Priorities[value as Priority];
    if (field === 'AssigneeId') return people.find(one => one.UserId === value)?.Name ?? String(value);
    return field === 'Title' ? String(value) : formatDate(String(value).slice(0, 10), reader);
  };
  async function save(changes: readonly RowChange[]): Promise<RowProblem[]> {
    const problems: RowProblem[] = [];
    /* Grouped by tags, one task can stand in two rows. */
    const tasks = new Map<number, { task: Line; ids: unknown[]; values: Record<string, unknown> }>();
    for (const { id, item, values } of changes) {
      const task = item as unknown as Line;
      const known = tasks.get(task.TaskId!) ?? { task, ids: [], values: {} };
      known.ids.push(id);
      Object.assign(known.values, values);
      tasks.set(task.TaskId!, known);
    }
    for (const [TaskId, { task, ids, values }] of tasks) {
      const field = Object.keys(values)[0]!;
      try {
        await ask('Tasks/Task/Update', { TaskId, Version: task.Version, Entity: { ...values, ...('DueDate' in values && !values['DueDate'] ? { DueTime: null } : {}) } });
      } catch (error) {
        if (!(error instanceof Refusal)) throw error;
        let { message } = error;
        const now = error.code === 'ConcurrencyConflict' ? await read(TaskId).catch(() => null) : null;
        if (now) {
          /* What was typed stays, and the person decides with the other value in sight. */
          task.Version = now.Version;
          message = text('ChangedMeanwhile', shown(field, now[field as keyof Task]));
        }
        problems.push(...ids.map(id => ({ id, field: error.field && error.field in values ? error.field : field, message })));
      }
    }
    if (!problems.length) await reload();
    return problems;
  }
  const choice = (items: readonly { value: string | number; text: string }[]) => ({ kind: 'choice' as const, items });
  return editCells(list, {
    columns: {
      Title: { kind: 'text', required: true, maxLength: LONGEST_TITLE },
      StatusId: { kind: 'choice', required: true, items: item => {
        const task = item as unknown as Line & Task;
        const now = workflowOf(task)?.Statuses.find(status => status.StatusId === task.StatusId);
        return [...(now ? [now] : []), ...nextStatuses(task)].map(status => ({ value: status.StatusId, text: nameOf(status) }));
      } },
      Priority: { required: true, ...choice(Object.entries(page.Priorities).map(([value, name]) => ({ value, text: name }))) },
      ...(may('Assign') ? { AssigneeId: choice(people.map(one => ({ value: one.UserId, text: one.Name }))) } : {}),
      StartDate: { kind: 'date' },
      DueDate: { kind: 'date', check: (value, item) => (value && item['StartDate'] && String(value) < String(item['StartDate']) ? say('Site.TaskList.DueBeforeStart') : null) },
    },
    isLocked: item => { const line = item as unknown as Line; return !isTask(line) || !line.MayEdit; },
    onSave: save,
  });
}
