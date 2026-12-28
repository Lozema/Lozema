/** @jsxImportSource react */
import { Button, Callout, EmptyState, RowActions, SegmentedControl, Skeleton } from '@lozema/react';
import { useEffect, useMemo, useState } from 'react';
import { TaskDialogs, taskActions, taskMenu, type Asking } from '../actions.tsx';
import { isOpen, listTasks, newTask, type Task } from '../client.ts';
import { DueText, Facts, number, PriorityMark, StatusBadge, TaskNumber, text as shared } from '../parts.tsx';
import { text } from './marks.tsx';
import type { Project } from './projects.ts';

const AT_ONCE = 200;
type Which = 'open' | 'all';

/** The tasks of the project that the reader sees, under its sections. */
export default function ProjectTasks({ project, turn, mayAdd, onChanged }: { project: Project; turn: number; mayAdd: boolean; onChanged: () => void }) {
  const [which, setWhich] = useState<Which>('open');
  const [take, setTake] = useState(AT_ONCE);
  const [found, setFound] = useState<{ which: Which; tasks: Task[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const [asking, setAsking] = useState<Asking>(null);
  const actions = useMemo(() => taskActions(onChanged), [onChanged]);
  useEffect(() => {
    let isWanted = true;
    listTasks({ EqualityFilter: { ProjectId: project.ProjectId }, Filter: which === 'open' ? { Open: true } : {}, Sort: ['DueDate', 'TaskId'], Take: take }).then(({ Entities: tasks = [], TotalCount: total = 0 }) => {
      if (!isWanted) return;
      setFound({ which, tasks, total });
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message || shared('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [project.ProjectId, which, take, turn]);

  const tasks = found?.which === which ? found.tasks : undefined;
  const sections = [...(project.Sections ?? []).map(one => ({ id: one.Id as number | undefined, name: one.Name })), { id: undefined, name: text('NoSection') }];
  const groups = tasks && sections.map(section => ({ ...section, tasks: tasks.filter(task => task.SectionId === section.id) })).filter(group => group.tasks.length || group.id);
  const add = mayAdd ? <Button icon="plus" onClick={() => newTask({ ProjectId: project.ProjectId })}>{shared('New')}</Button> : null;
  return (
    <div className="task-body">
      <div className="task-tools"><SegmentedControl<Which> label={text('WhichTasks')} value={which} onChange={next => { setWhich(next); setTake(AT_ONCE); }} items={[{ value: 'open', text: text('OpenOnes') }, { value: 'all', text: text('AllOnes') }]} /></div>
      {problem ? <Callout tone="danger" title={shared('NotLoaded')} announce actions={<Button size="sm" onClick={onChanged}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {!groups ? problem ? null : <div aria-busy="true" className="task-loading">{[1, 2, 3].map(one => <Skeleton key={one} />)}</div>
        : tasks?.length ? groups.map(group => (
          <section key={group.id ?? 0} className="task-section" aria-label={group.name}>
            {sections.length > 1 ? <header><h2><bdi>{group.name}</bdi> <span className="lz-num task-count">{number(group.tasks.length)}</span></h2>{mayAdd && group.id ? <Button size="sm" variant="quiet" icon="plus" aria-label={text('AddTo', group.name)} onClick={() => newTask({ ProjectId: project.ProjectId, SectionId: group.id! })}>{shared('New')}</Button> : null}</header> : null}
            {group.tasks.length ? <ul className="task-list project-tasks">{group.tasks.map(task => (
              <li key={task.TaskId} className="task-row" data-task={task.TaskId} data-done={!isOpen(task) || undefined}>
                <div className="task-what">
                  <span className="task-title"><a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a></span>
                  <Facts><TaskNumber id={task.TaskId} />{task.MilestoneName ? <span><bdi>{task.MilestoneName}</bdi></span> : null}{task.ParentTitle ? <span><bdi>{task.ParentTitle}</bdi></span> : null}{task.AssigneeName ? <span><bdi>{task.AssigneeName}</bdi></span> : null}</Facts>
                </div>
                <div className="task-state"><DueText task={task} /><PriorityMark priority={task.Priority} /><StatusBadge task={task} /></div>
                <RowActions record={task.Title} items={taskMenu(task, actions, setAsking)} />
              </li>
            ))}</ul> : <p className="lz-muted project-line">{text('EmptySection')}</p>}
          </section>
        )) : <EmptyState kind="noData" level={3} title={text(which === 'open' ? 'NoOpenTasks' : 'NoTasksYet')} text={mayAdd ? text('NoTasksText') : undefined} action={add} />}
      {found && tasks && tasks.length < found.total ? <Button onClick={() => setTake(Math.min(take + AT_ONCE, 1000))}>{shared('More')}</Button> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
    </div>
  );
}
