/** @jsxImportSource react */
import { formatNumber, type IconName } from '@lozema/core';
import { Badge, Icon } from '@lozema/react';
import { Avatar } from '@lozema/react/content';
import { reader } from '../../Shared/page.tsx';
import { page, type Task } from '../client.ts';
import { DueText, number, PriorityMark, TaskNumber } from '../parts.tsx';
import type { Count } from './boardState.ts';
import { text } from './boardText.ts';

const ICONS: Record<string, IconName> = { comments: 'mail', attachments: 'file', checklist: 'check', subtasks: 'list' };
const TAGS = 3;

function Fact({ name, icon, count: { All, Done } }: { name: string; icon: IconName; count: Count }) {
  const shown = Done === undefined ? number(All) : `${number(Done)}/${number(All)}`;
  return <span className="task-mark" title={name}><Icon name={icon} /><span className="lz-sr">{name}: </span><span className="lz-num" dir="ltr">{shown}</span></span>;
}

interface CardProps {
  task: Task;
  counts: Readonly<Record<string, Count>>;
  /** What the reader chose to see. */
  facts: readonly string[];
  isCompact: boolean;
}

/** Above the title. */
export function CardHead({ task, counts, facts, isCompact }: CardProps) {
  const isBlocked = task.State === 'blocked' || (facts.includes('blockers') && Boolean(counts['blockers']?.All));
  const head = [
    facts.includes('number') ? <TaskNumber key="number" id={task.TaskId} /> : null,
    !isCompact && facts.includes('project') && task.ProjectName ? <bdi key="project" className="task-card-project">{task.ProjectName}</bdi> : null,
    isBlocked ? <Badge key="blocked" tone="danger" icon="stop">{text('Blocked')}</Badge> : null,
  ].filter(Boolean);
  return head.length ? <div className="task-card-head">{head}</div> : null;
}

/** Below the title. */
export function CardMore({ task, counts, facts, isCompact }: CardProps) {
  const has = (key: string) => facts.includes(key);
  const names = page.View!.Facts;
  const more = isCompact ? [] : Object.entries(names).flatMap(([key, name]) => {
    const count = key === 'subtasks' ? { All: task.Subtasks, Done: task.SubtasksDone } : counts[key];
    return key !== 'blockers' && has(key) && count?.All ? [<Fact key={key} name={name} icon={ICONS[key] ?? 'info'} count={count} />] : [];
  });
  const tags = isCompact || !has('tags') ? [] : task.Tags ?? [];
  const state = [
    has('priority') && task.Priority !== 'none' ? <PriorityMark key="priority" priority={task.Priority} /> : null,
    has('due') && task.DueDate ? <DueText key="due" task={task} /> : null,
    ...more,
    !isCompact && has('estimate') && task.EstimatedMinutes ? <span key="estimate" className="task-mark" title={text('Estimate')}><Icon name="clock" /><span className="lz-sr">{text('Estimate')}: </span><span className="lz-num">{text('Hours', formatNumber(task.EstimatedMinutes / 60, reader, { maximumFractionDigits: 1 }))}</span></span> : null,
  ].filter(Boolean);
  return (
    <>
      {tags.length ? <p className="task-card-tags">{tags.slice(0, TAGS).map(tag => <Badge key={tag}><bdi>{tag}</bdi></Badge>)}{tags.length > TAGS ? <span className="lz-num" dir="ltr">+{number(tags.length - TAGS)}</span> : null}</p> : null}
      {state.length || (has('assignee') && task.AssigneeName) ? (
        <div className="task-card-foot">{state}{has('assignee') && task.AssigneeName ? <span className="task-card-person" title={task.AssigneeName}><span className="lz-sr">{text('Assignee')}: </span><Avatar name={task.AssigneeName} alone /></span> : null}</div>
      ) : null}
    </>
  );
}
