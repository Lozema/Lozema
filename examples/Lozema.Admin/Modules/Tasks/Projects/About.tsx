/** @jsxImportSource react */
import { Badge, Button, EmptyState, Icon, MenuButton, showToast } from '@lozema/react';
import { resolveUrl } from '@serenity-is/corelib';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { ask } from '../../Shared/page.tsx';
import { page, todayHere } from '../client.ts';
import type { TaskRecord } from '../Page/task.ts';
import { number } from '../parts.tsx';
import { Day, field, ProjectProgress, TargetDay, text } from './marks.tsx';
import type { Counts } from './ProjectPage.tsx';
import { words, type Project, type RecordType } from './projects.ts';

const RecordChoice = lazy(() => import('./RecordChoice.tsx'));
const LINK = { 'Sales.Order': 'LinkOrder', 'Sales.Product': 'LinkProduct' } as const;

/** What the server cleaned before it was stored, see RichText.cs. No other HTML may come here. */
// oxlint-disable-next-line react/no-danger -- stored text that the server has cleaned
const StoredText = ({ html }: { html: string }) => <div className="lz-rich-text task-text" dir="auto" dangerouslySetInnerHTML={{ __html: html }} />;
const hours = (minutes: number) => text('Hours', number(Math.round(minutes / 6) / 10));

const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="host-card" aria-label={title}><h2>{title}</h2>{children}</section>;

/** The facts of a project, how far it is, who works on it, and what belongs to it. */
export default function About({ project, counts, recorded, records, mayManage, onChanged }: { project: Project; counts: Counts; recorded: number; records: readonly TaskRecord[]; mayManage: boolean; onChanged: () => void }) {
  const today = todayHere();
  const [choosing, setChoosing] = useState<RecordType | null>(null);
  const facts: [string, ReactNode][] = [
    [field('OwnerId'), project.OwnerName], [field('ManagerId'), project.ManagerName], [field('Priority'), project.Priority === 'none' ? null : page.Priorities[project.Priority]],
    [field('StartDate'), project.StartDate ? <Day value={project.StartDate} /> : null], [field('TargetDate'), project.TargetDate ? <TargetDay project={project} /> : null], [field('CompletedDate'), project.CompletedDate ? <Day value={project.CompletedDate} /> : null],
    [text('Estimate'), project.EstimatedMinutes ? hours(project.EstimatedMinutes) : null], [text('TasksEstimate'), counts.TasksMinutes ? hours(counts.TasksMinutes) : null], [text('TasksRecorded'), recorded ? hours(recorded) : null],
    [field('Tags'), project.Tags?.length ? <span className="host-line project-tags">{project.Tags.map(tag => <Badge key={tag}>{tag}</Badge>)}</span> : null],
  ];
  const unlink = async (record: TaskRecord) => {
    try {
      await ask('Tasks/Project/Unlink', { ProjectId: project.ProjectId, RecordType: record.RecordType, RecordId: record.RecordId });
      onChanged();
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  const people = [...(project.Members ?? []).map(one => ({ key: `m${one.UserId}`, name: one.Name, role: one.Role, isTeam: false })), ...(project.Teams ?? []).map(one => ({ key: `t${one.TeamId}`, name: one.Name, role: one.Role, isTeam: true }))];
  return (
    <div className="task-halves">
      <div>
        <Card title={text('HowFar')}>
          <ProjectProgress project={project} tasks={counts.Tasks ?? 0} done={counts.TasksDone ?? 0} />
          {counts.TasksOverdue ? <p className="task-late project-line">{text('OverdueTasks', number(counts.TasksOverdue))}</p> : null}
          <p className="lz-muted project-line">{text(project.ProgressBy === 'manual' ? 'ByHand' : 'SeenOnly')}</p>
        </Card>
        {project.Description ? <Card title={field('Description')}><StoredText html={project.Description} /></Card> : null}
        <Card title={field('Milestones')}>
          {project.Milestones?.length ? <ul className="task-brief">{project.Milestones.map(one => {
            const isLate = !one.CompletedDate && Boolean(one.DueDate) && one.DueDate!.slice(0, 10) < today;
            return (
              <li key={one.Id}>
                <span><bdi>{one.Name}</bdi></span>
                <span className="task-state">
                  {one.CompletedDate ? <Badge tone="success" icon="check">{text('DoneOn')} <Day value={one.CompletedDate} /></Badge> : one.DueDate ? <span className={isLate ? 'task-due task-late' : 'task-due'}><Icon name={isLate ? 'alert' : 'calendar'} /><span className="lz-sr">{text(isLate ? 'Late' : 'Due')}: </span><Day value={one.DueDate} /></span> : <span className="lz-muted">{text('NoDay')}</span>}
                </span>
              </li>
            );
          })}</ul> : <p>{text('NoMilestones')}</p>}
        </Card>
      </div>
      <div>
        <Card title={text('Facts')}><dl className="host-facts">{facts.filter(([, value]) => value).map(([title, value]) => <div key={title}><dt>{title}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl></Card>
        <Card title={text('People')}>
          {people.length ? <ul className="task-brief">{people.map(one => <li key={one.key}><span className="host-line"><Icon name={one.isTeam ? 'users' : 'user'} />{one.isTeam ? <span className="lz-sr">{text('Team')}: </span> : null}<bdi>{one.name}</bdi></span><span className="lz-muted">{words.Roles[one.role]}</span></li>)}</ul> : <p>{text(project.Visibility === 'personal' ? 'OnlyYou' : 'NoPeople')}</p>}
        </Card>
        <Card title={text('Records')}>
          {records.length ? <ul className="task-records">{records.map(record => (
            <li key={`${record.RecordType} ${record.RecordId}`}>
              <Icon name={record.Icon as 'box'} />
              <div><a href={resolveUrl(record.Url)}><bdi>{record.Title}</bdi></a>{record.Detail ? <p><bdi>{record.Detail}</bdi></p> : null}</div>
              {mayManage ? <Button size="sm" variant="quiet" aria-label={text('UnlinkOne', record.Title)} onClick={() => unlink(record)}>{text('Unlink')}</Button> : null}
            </li>
          ))}</ul> : <EmptyState kind="noData" level={3} title={text('NoRecords')} text={text('NoRecordsText')} />}
          {mayManage && words.RecordTypes.length ? <p className="project-line"><MenuButton label={text('LinkRecord')} icon="plus" size="sm" items={words.RecordTypes.map(type => ({ text: text(LINK[type]), onSelect: () => setChoosing(type) }))} /></p> : null}
          {choosing ? <Suspense><RecordChoice type={choosing} title={text(LINK[choosing])} projectId={project.ProjectId} linked={records} onLinked={onChanged} onClose={() => setChoosing(null)} /></Suspense> : null}
        </Card>
      </div>
    </div>
  );
}
