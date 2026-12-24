/** @jsxImportSource react */
import { Button, Callout, EmptyState, SidePanel, Skeleton } from '@lozema/react';
import { resolveUrl } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { listTasks, type Task, type TaskListRequest } from '../client.ts';
import { DueText, Facts, number, PriorityMark, StatusBadge, TaskNumber, text as shared } from '../parts.tsx';

const AT_ONCE = 50;

/** The tasks behind one number of a report. The server finds them with the condition that counted them. */
export default function Behind({ title, request, text, onClose }: { title: string; request: TaskListRequest; text: (key: string, ...values: string[]) => string; onClose: () => void }) {
  const [take, setTake] = useState(AT_ONCE);
  const [turn, setTurn] = useState(0);
  const [found, setFound] = useState<{ tasks: Task[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const sent = JSON.stringify(request);
  useEffect(() => {
    let isWanted = true;
    listTasks({ ...(JSON.parse(sent) as TaskListRequest), Sort: ['DueDate', 'TaskId'], Take: take }).then(({ Entities: tasks = [], TotalCount: total = 0 }) => { if (isWanted) { setFound({ tasks, total }); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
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
