/** @jsxImportSource react */
import { Button, ProgressBar } from '@lozema/react';
import { Meter } from '@lozema/react/charts';
import { stringFormat, type ListResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { momentText, say } from '../../Shared/page.tsx';
import type { Task, TaskListRequest } from '../client.ts';
import { DueText, number, StatusBadge, TaskNumber } from '../parts.tsx';
import Behind, { type GroupRequest } from './Behind.tsx';
import { SHOWN, TASK_PARTS, type TaskPartKey } from './dashboardParts.ts';
import ReportPicture from './ReportPicture.tsx';
import { pictureOf, type Found } from './reports.ts';

interface Group { Key: string; Name: string; Count: number }
interface Decision { ApprovalId: number; Position: number; Title: string; Address?: string; AskedBy: string; InsertDate: string; ForName?: string }
interface Project { ProjectId: number; Name: string; Code: string; Tasks: number; TasksDone: number }
type Opened = { title: string; request: TaskListRequest | GroupRequest } | null;

const words = (group: string) => (key: string, ...values: string[]) => stringFormat(say(`Site.${group}.${key}`), ...values);
const text = words('TaskDashboard');
const reports = words('TaskReportPage');
/** More names than this make a part as long as a page. The others are in the reports. */
const MOST_GROUPS = 8;

const Tasks = ({ of, tasks, total, open }: { of: TaskPartKey; tasks: readonly Task[]; total: number; open: () => void }) => total === 0 ? <p>{text(`${TASK_PARTS[of].name}Empty`)}</p> : (
  <>
    <p className="host-figure"><strong className="lz-num">{number(total)}</strong></p>
    <ul className="host-rows">{tasks.map(task => (
      <li key={task.TaskId} data-task={task.TaskId}>
        <span>
          <a href={`tasks/${task.TaskId}`}><bdi>{task.Title}</bdi></a>
          <small><TaskNumber id={task.TaskId} />{task.ProjectName ? <> · <bdi>{task.ProjectName}</bdi></> : null}{of !== 'tasksToday' && task.AssigneeName ? <> · <bdi>{task.AssigneeName}</bdi></> : null}</small>
        </span>
        {of === 'tasksDone' && task.CompletedDate ? <bdi className="lz-num lz-muted" dir="ltr">{momentText(task.CompletedDate)}</bdi> : <DueText task={task} />}
        {of === 'tasksBlocked' || of === 'tasksDone' ? null : <StatusBadge task={task} />}
      </li>
    ))}</ul>
    {total > tasks.length ? <p><Button size="sm" onClick={open}>{text('ShowAll', number(total))}</Button></p> : null}
  </>
);

/** What this person can decide now, the oldest first, whatever kind of thing it is. The answer is given on the page of the thing. */
function Awaiting({ decisions }: { decisions: readonly Decision[] }) {
  const [isLong, setLong] = useState(false);
  if (decisions.length === 0) return <p>{text('AwaitingEmpty')}</p>;
  return (
    <>
      <p className="host-figure"><strong className="lz-num">{number(decisions.length)}</strong></p>
      <ul className="host-rows">{(isLong ? decisions : decisions.slice(0, SHOWN)).map(one => (
        <li key={`${one.ApprovalId}-${one.Position}`} data-approval={one.ApprovalId}>
          <span>
            {one.Address ? <a href={one.Address.replace(/^[~/]+/, '')}><bdi>{one.Title}</bdi></a> : <bdi>{one.Title}</bdi>}
            <small><bdi>{text('AskedBy', one.AskedBy)}</bdi>{one.ForName ? <> · <bdi>{text('InPlaceOf', one.ForName)}</bdi></> : null}</small>
          </span>
          <bdi className="lz-num lz-muted" dir="ltr">{momentText(one.InsertDate)}</bdi>
        </li>
      ))}</ul>
      {decisions.length > SHOWN && !isLong ? <p><Button size="sm" onClick={() => setLong(true)}>{text('ShowAll', number(decisions.length))}</Button></p> : null}
    </>
  );
}

/** The groups keep the order of the server, people by their names. Nobody stands first because of a number. */
function Groups({ groups, open }: { groups: readonly Group[]; open: (group: Group) => void }) {
  const [isLong, setLong] = useState(false);
  if (groups.length === 0) return <p>{text('NoTasks')}</p>;
  const all = groups.reduce((sum, group) => sum + group.Count, 0);
  return (
    <>
      <ul className="host-rows">{(isLong ? groups : groups.slice(0, MOST_GROUPS)).map(group => (
        <li key={group.Key} data-group={group.Key}>
          <Meter label={group.Name} value={group.Count} max={all} />
          <Button size="sm" aria-label={text('ShowOf', group.Name)} onClick={() => open(group)}>{text('Show')}</Button>
        </li>
      ))}</ul>
      {groups.length > MOST_GROUPS && !isLong ? <p><Button size="sm" onClick={() => setLong(true)}>{text('ShowAll', number(groups.length))}</Button></p> : null}
    </>
  );
}

const Projects = ({ projects }: { projects: readonly Project[] }) => projects.length === 0 ? <p>{text('NoProjects')}</p> : (
  <ul className="host-rows">{projects.map(project => (
    <li key={project.ProjectId} data-project={project.ProjectId}>
      <span><a href={`tasks/projects/${project.ProjectId}`}><bdi>{project.Name}</bdi></a><small><bdi className="lz-num" dir="ltr">{project.Code}</bdi></small></span>
      {project.Tasks ? <ProgressBar label={text('DoneOf', number(project.TasksDone), number(project.Tasks))} value={project.TasksDone} max={project.Tasks} /> : <span className="lz-muted">{text('NoTasks')}</span>}
    </li>
  ))}</ul>
);

function Trend({ found }: { found: Found }) {
  /* Only how many were completed: the rest of the report is one press away. */
  const picture = pictureOf(found, 'time');
  return picture ? <ReportPicture title={text('Trend')} axis={text('Day')} found={found} at={[0]} isTime text={reports} /> : <p>{text('TrendEmpty')}</p>;
}

/** Both sums of the report beside each other, on the day on which the tasks were completed. */
function Time({ found }: { found: Found }) {
  const at = ['estimate', 'recorded'].map(key => found.Columns.findIndex(column => column.Key === key));
  return at.some(i => found.Total[i]) ? <ReportPicture title={text('Time')} axis={text('Day')} found={found} at={at} isTime text={reports} /> : <p>{text('TimeEmpty')}</p>;
}

/** What stands in a part of the dashboard, once its answer is there. A file of its own, loaded when such a part is on the dashboard. */
export default function TaskPart({ of, answer, question }: { of: TaskPartKey; answer: object; question: object }) {
  const [opened, setOpened] = useState<Opened>(null);
  const title = text(TASK_PARTS[of].name);
  const inside = () => {
    if (of === 'tasksTrend') return <Trend found={(answer as { Found: Found }).Found} />;
    if (of === 'tasksTime') return <Time found={(answer as { Found: Found }).Found} />;
    if (of === 'tasksAwaiting') return <Awaiting decisions={(answer as { Decisions: Decision[] }).Decisions} />;
    if (of === 'tasksProgress') return <Projects projects={(answer as ListResponse<Project>).Entities ?? []} />;
    if ('Groups' in answer) {
      const groups = answer.Groups as Group[];
      const asked = question as GroupRequest;
      return <Groups groups={groups} open={group => setOpened({ title: `${title}: ${group.Name}`, request: { ...asked, Only: group.Key } })} />;
    }
    const { Entities: tasks = [], TotalCount: total = 0 } = answer as ListResponse<Task>;
    return <Tasks of={of} tasks={tasks} total={total} open={() => setOpened({ title, request: question as TaskListRequest })} />;
  };
  return <>{inside()}{opened ? <Behind {...opened} text={reports} onClose={() => setOpened(null)} /> : null}</>;
}
