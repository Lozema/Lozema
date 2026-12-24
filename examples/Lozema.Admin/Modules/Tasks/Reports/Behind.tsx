/** @jsxImportSource react */
import { Button, Callout, EmptyState, SidePanel, Skeleton } from '@lozema/react';
import { resolveUrl } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, zone } from '../../Shared/page.tsx';
import { listTasks, type Task, type TaskListRequest, type TaskListResponse } from '../client.ts';
import { DueText, Facts, number, PriorityMark, StatusBadge, TaskNumber, text as shared } from '../parts.tsx';

const AT_ONCE = 50;
/** One group of tasks: the others are folded. */
export type GroupRequest = Pick<TaskListRequest, 'Filter' | 'EqualityFilter'> & { By: string; Folded: string[] };

async function read(request: TaskListRequest | GroupRequest, Take: number): Promise<{ tasks: Task[]; total: number }> {
  const asked = { Sort: ['DueDate', 'TaskId'], ...request, Take };
  if (!('By' in request)) {
    const { Entities: tasks = [], TotalCount: total = 0 } = await listTasks(asked);
    return { tasks, total };
  }
  /* The tasks come in no order, and their places say it. */
  const { Entities = [], TotalCount: total = 0, Places } = await ask<TaskListResponse & { Places: { TaskId: number }[] }>('Tasks/View/Groups', { ...asked, TimeZone: zone });
  const byId = new Map(Entities.map(task => [task.TaskId, task]));
  return { tasks: Places.flatMap(({ TaskId }) => byId.get(TaskId) ?? []), total };
}

/** The tasks behind one number of a report or of the dashboard. The server finds them with the condition that counted them. */
export default function Behind({ title, request, text, onClose }: { title: string; request: TaskListRequest | GroupRequest; text: (key: string, ...values: string[]) => string; onClose: () => void }) {
  const [take, setTake] = useState(AT_ONCE);
  const [turn, setTurn] = useState(0);
  const [found, setFound] = useState<{ tasks: Task[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const sent = JSON.stringify(request);
  useEffect(() => {
    let isWanted = true;
    read(JSON.parse(sent) as TaskListRequest | GroupRequest, take).then(answer => { if (isWanted) { setFound(answer); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [sent, take, turn]);
  return (
    <SidePanel open width="40rem" title={title} onClose={onClose}>
      {problem ? <Callout tone="danger" title={shared('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found ? found.tasks.length ? <>
        <p className="lz-muted">{text('Behind', number(found.total))}</p>
        <ul className="task-brief">{found.tasks.map(task => (
          <li key={task.TaskId} data-task={task.TaskId}>
            <div className="task-what">
              <a href={resolveUrl(`~/tasks/${task.TaskId}`)}><bdi>{task.Title}</bdi></a>
              <Facts><TaskNumber id={task.TaskId} />{task.ProjectName ? <span><bdi>{task.ProjectName}</bdi></span> : null}{task.AssigneeName ? <span><bdi>{task.AssigneeName}</bdi></span> : null}</Facts>
            </div>
            <div className="task-state"><DueText task={task} /><PriorityMark priority={task.Priority} /><StatusBadge task={task} /></div>
          </li>
        ))}</ul>
        {found.tasks.length < found.total ? <Button onClick={() => setTake(take + AT_ONCE)}>{text('More')}</Button> : null}
      </> : <EmptyState kind="noData" level={3} title={text('NothingBehind')} /> : problem ? null : <Skeleton shape="record" />}
    </SidePanel>
  );
}
