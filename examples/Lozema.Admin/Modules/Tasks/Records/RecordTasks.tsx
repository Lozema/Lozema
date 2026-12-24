/** @jsxImportSource react */
import { Button, Callout, RowActions, showToast, Skeleton } from '@lozema/react';
import { stringFormat } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { listTasks, may, newTask, onNewTask, type Task } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { DueText, Facts, number, PriorityMark, StatusBadge, TaskNumber, text as shared } from '../parts.tsx';

const LinkTask = lazy(() => import('./LinkTask.tsx'));
const text = (key: string, ...values: string[]) => stringFormat(say(`Site.RecordTasks.${key}`), ...values);
const STEP = 20;
interface Found { tasks: Task[]; total: number; open: number; late: number }

/** The tasks of one record. The list and every number hold only what the reader may see. */
export default function RecordTasks({ type: RecordType, id: RecordId, level: Heading = 'h2' }: { type: string; id: string; level?: 'h2' | 'h3' }) {
  const [asked, setAsked] = useState({ take: STEP, hasClosed: false });
  const [found, setFound] = useState<Found>();
  const [problem, setProblem] = useState<string>();
  const [isLinking, setLinking] = useState(false);
  const load = useCallback(() => setAsked(now => ({ ...now })), []);
  useEffect(() => {
    let isWanted = true;
    const of = { RecordType, RecordId };
    const total = async (more: object) => (await listTasks({ Filter: { ...of, Open: true, ...more }, Take: 1 })).TotalCount ?? 0;
    Promise.all([listTasks({ Filter: { ...of, ...(asked.hasClosed ? {} : { Open: true }) }, Sort: ['DueDate', 'TaskId DESC'], Take: asked.take }), total({}), total({ Due: 'overdue' })]).then(([{ Entities: tasks = [], TotalCount = 0 }, open, late]) => {
      if (!isWanted) return;
      setFound({ tasks, total: TotalCount, open, late });
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
  }, [RecordType, RecordId, asked]);
  useEffect(() => onNewTask(load), [load]);
  const unlink = async (TaskId: number) => {
    try {
      await ask('Tasks/Task/Unlink', { TaskId, RecordType, RecordId });
      showToast(text('Unlinked'));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    load();
  };
  return (
    <section className="host-card record-tasks" aria-label={text('Title')}>
      <div className="host-card-head">
        <Heading>{text('Title')}{found ? <small> {text('OpenCount', number(found.open))}{found.late ? <span className="task-late"> · {text('LateCount', number(found.late))}</span> : null}</small> : null}</Heading>
        <span className="task-panel-tools">
          <Button size="sm" onClick={() => setLinking(true)}>{text('Link')}</Button>
          {may('Create') ? <Button size="sm" icon="plus" onClick={() => newTask({ Records: [{ RecordType, RecordId }] })}>{shared('New')}</Button> : null}
        </span>
      </div>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found ? found.tasks.length ? (
        <ul className="task-brief">{found.tasks.map(task => (
          <li key={task.TaskId} data-task={task.TaskId}>
            <div className="task-what">
              <a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a>
              <Facts><TaskNumber id={task.TaskId} />{task.AssigneeName ? <bdi>{task.AssigneeName}</bdi> : null}</Facts>
            </div>
            <div className="task-state"><DueText task={task} /><PriorityMark priority={task.Priority} /><StatusBadge task={task} />{task.MayEdit ? <RowActions record={task.Title} items={[{ text: text('Unlink'), onSelect: () => unlink(task.TaskId) }]} /> : null}</div>
          </li>
        ))}</ul>
      ) : <p>{text(asked.hasClosed ? 'NothingAtAll' : 'Nothing')}</p> : problem ? null : <Skeleton />}
      {found ? <div className="task-panel-head">
        {found.tasks.length < found.total ? <Button size="sm" onClick={() => setAsked(now => ({ ...now, take: now.take + STEP }))}>{shared('More')}</Button> : null}
        <Button size="sm" variant="quiet" onClick={() => setAsked({ take: STEP, hasClosed: !asked.hasClosed })}>{text(asked.hasClosed ? 'HideClosed' : 'ShowClosed')}</Button>
      </div> : null}
      {isLinking ? <Suspense><LinkTask RecordType={RecordType} RecordId={RecordId} onClose={() => setLinking(false)} onLinked={load} /></Suspense> : null}
      <OpenTask onChanged={load} />
    </section>
  );
}
