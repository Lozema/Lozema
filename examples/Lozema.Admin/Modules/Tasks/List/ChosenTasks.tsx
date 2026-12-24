/** @jsxImportSource react */
import { Button, Callout, ConfirmDialog, MenuButton, showToast, type MenuEntry } from '@lozema/react';
import { useState } from 'react';
import { failed, dayItems, priorityItems, TaskDialogs, type Asking, type TaskActions } from '../actions.tsx';
import { archiveTasks, changeTasks, deleteTasks, may, nameOf, nextStatuses, restoreTasks, workflowOf, type Failure, type Task } from '../client.ts';
import { number, text as shared } from '../parts.tsx';
import { text } from './TasksGrid.tsx';

/** The most that the server changes with one request. */
const MOST = 200;
const NAMED = 5;

/** The tasks that the server refused, by name and with the reason of each. */
function Refused({ failures, tasks, onClose }: { failures: readonly Failure[]; tasks: ReadonlyMap<number, Task>; onClose: () => void }) {
  return (
    <Callout tone="danger" title={text('Refused', number(failures.length))} onClose={onClose} announce>
      <ul>
        {failures.slice(0, NAMED).map(one => <li key={one.TaskId}><bdi>{one.Title ?? tasks.get(one.TaskId)?.Title ?? `T-${one.TaskId}`}</bdi>: {one.Message}</li>)}
        {failures.length > NAMED ? <li>{text('AndMore', number(failures.length - NAMED))}</li> : null}
      </ul>
    </Callout>
  );
}

/** What can be done with the chosen tasks, and what came of it. Those that were refused stay chosen. */
export default function ChosenTasks({ tasks, isArchive, onKeep, onDone }: { tasks: readonly Task[]; isArchive: boolean; onKeep: (ids: readonly number[]) => void; onDone: () => void }) {
  const [failures, setFailures] = useState<{ of: readonly Failure[]; tasks: ReadonlyMap<number, Task> }>({ of: [], tasks: new Map() });
  const [isBusy, setBusy] = useState(false);
  const [asking, setAsking] = useState<Asking>(null);
  const [isDeleting, setDeleting] = useState(false);
  const run = async (some: readonly Task[], work: (ids: number[]) => Promise<Failure[]>, done: (count: string) => void) => {
    setBusy(true);
    try {
      const refused = await work(some.map(task => task.TaskId));
      setFailures({ of: refused, tasks: new Map(some.map(task => [task.TaskId, task])) });
      onKeep(refused.map(one => one.TaskId));
      if (refused.length < some.length) done(number(some.length - refused.length));
      onDone();
    } catch (error) {
      /* Nothing was changed, so everything stays chosen. */
      failed(error);
    }
    setBusy(false);
  };
  const change = (some: readonly Task[], entity: Parameters<typeof changeTasks>[1]) => run(some, ids => changeTasks(ids, entity), count => showToast(shared('Changed', count)));
  const actions = { change } as unknown as TaskActions;
  const isTooMany = tasks.length > MOST;
  const isOff = isBusy || isTooMany;
  /* Each workflow has statuses of its own. */
  const isOneWorkflow = new Set(tasks.map(task => workflowOf(task)?.WorkflowId)).size === 1;
  const statuses: MenuEntry[] = isOneWorkflow && tasks.length
    ? nextStatuses(tasks[0]!).concat(tasks.length > 1 ? workflowOf(tasks[0]!)!.Statuses.filter(status => status.StatusId === tasks[0]!.StatusId) : [])
      .filter(status => tasks.every(task => task.StatusId === status.StatusId || nextStatuses(task).some(next => next.StatusId === status.StatusId)))
      .map(status => ({ text: nameOf(status), onSelect: () => void change(tasks, { StatusId: status.StatusId }) }))
    : [];
  return (
    <>
      {tasks.length ? (
        <section className="host-chosen" aria-label={shared('Chosen', number(tasks.length))}>
          <strong>{shared('Chosen', number(tasks.length))}</strong>
          {isArchive ? (
            <>
              {may('Restore') ? <Button icon="back" disabled={isOff} onClick={() => void run(tasks, restoreTasks, count => showToast(text('Restored', count)))}>{text('Restore')}</Button> : null}
              {may('Delete') ? <Button variant="danger" disabled={isOff} onClick={() => setDeleting(true)}>{text('Delete')}</Button> : null}
            </>
          ) : (
            <>
              {statuses.length ? <MenuButton label={text('SetStatus')} disabled={isOff} items={statuses} /> : <span>{text('OneWorkflow')}</span>}
              {may('Assign') ? <Button icon="user" disabled={isOff} onClick={() => setAsking({ what: 'person', tasks })}>{shared('Delegate')}</Button> : null}
              <MenuButton label={shared('SetPriority')} disabled={isOff} items={priorityItems(tasks, actions)} />
              <MenuButton label={shared('SetDue')} disabled={isOff} items={dayItems(tasks, actions, setAsking)} />
              {may('Archive') ? <Button icon="box" disabled={isOff} onClick={() => void run(tasks, archiveTasks, count => showToast(shared('Archived', count)))}>{shared('Archive')}</Button> : null}
            </>
          )}
          <Button variant="quiet" onClick={() => onKeep([])}>{shared('ClearChosen')}</Button>
          {isTooMany ? <output>{text('TooMany', number(MOST))}</output> : null}
        </section>
      ) : null}
      {failures.of.length ? <Refused failures={failures.of} tasks={failures.tasks} onClose={() => setFailures({ of: [], tasks: new Map() })} /> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
      <ConfirmDialog open={isDeleting} danger title={text('DeleteQuestion', number(tasks.length))} confirmText={text('Delete')} cancelText={text('Keep')} onCancel={() => setDeleting(false)}
        onConfirm={async () => { await run(tasks, deleteTasks, count => showToast(text('Deleted', count))); setDeleting(false); }}>
        {text('DeleteMeaning')}
      </ConfirmDialog>
    </>
  );
}
