/** @jsxImportSource react */
import { Button, Callout, MenuButton, Skeleton } from '@lozema/react';
import { useEffect, useMemo, useState } from 'react';
import { dayItems, TaskDialogs, taskActions, type Asking } from '../actions.tsx';
import { listTasks, type Task, type TaskListRequest } from '../client.ts';
import { Facts, number, PriorityMark, TaskNumber, text as shared } from '../parts.tsx';
import { text } from './words.ts';

const FIRST = 50;

/** The open tasks that no day has, for the same people and projects as the calendar. A day from the menu brings one onto it. */
export default function Unplanned({ filter, equal, version, onChanged }: { filter: NonNullable<TaskListRequest['Filter']>; equal: Record<string, unknown>; version: number; onChanged: () => void }) {
  const [found, setFound] = useState<{ tasks: Task[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const [take, setTake] = useState(FIRST);
  const [asking, setAsking] = useState<Asking>(null);
  const asked = JSON.stringify({ Filter: { ...filter, Open: true, Due: 'none' }, EqualityFilter: equal, Sort: ['TaskId DESC'], Take: take } satisfies TaskListRequest);
  useEffect(() => {
    let isWanted = true;
    listTasks(JSON.parse(asked) as TaskListRequest).then(
      ({ Entities: tasks = [], TotalCount: total = 0 }) => { if (isWanted) { setFound({ tasks, total }); setProblem(undefined); } },
      (error: Error) => { if (isWanted) setProblem(error.message); },
    );
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new version means that a task changed
  }, [asked, version]);
  const actions = useMemo(() => taskActions(onChanged), [onChanged]);
  return (
    <section className="task-unplanned" aria-labelledby="unplanned">
      <h2 id="unplanned">{text('Unplanned')}{found ? <> <span className="lz-num task-count">{number(found.total)}</span></> : null}</h2>
      <p className="lz-soft">{text(found?.total === 0 ? 'NothingUnplanned' : 'UnplannedText')}</p>
      {problem ? <Callout tone="danger" title={shared('NotLoaded')} actions={<Button size="sm" onClick={onChanged}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found ? found.tasks.length ? (
        <ul className="task-brief">
          {found.tasks.map(task => (
            <li key={task.TaskId}>
              <div>
                <a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a>
                <Facts><TaskNumber id={task.TaskId} />{task.AssigneeName ? <bdi>{task.AssigneeName}</bdi> : null}</Facts>
                <PriorityMark priority={task.Priority} />
              </div>
              {task.MayEdit ? <MenuButton size="sm" icon="calendar" label={shared('SetDue')} aria-label={`${shared('SetDue')}: ${task.Title}`} items={dayItems([task], actions, setAsking)} /> : null}
            </li>
          ))}
        </ul>
      ) : null : problem ? null : <Skeleton />}
      {found && found.tasks.length < found.total ? <Button size="sm" onClick={() => setTake(take + FIRST)}>{shared('More')}</Button> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
    </section>
  );
}
