/** @jsxImportSource react */
import { formatNumber, type IconName } from '@lozema/core';
import { Badge, Icon, RowActions, TextInput, type MenuEntry } from '@lozema/react';
import { Avatar } from '@lozema/react/content';
import { memo, useState, type KeyboardEvent } from 'react';
import { reader } from '../../Shared/page.tsx';
import { isOverdue, page, type Task } from '../client.ts';
import { DueText, number, PriorityMark, TaskNumber } from '../parts.tsx';
import type { Count } from './boardState.ts';
import { text } from './boardText.ts';

const ICONS: Record<string, IconName> = { comments: 'mail', attachments: 'file', checklist: 'check', subtasks: 'list' };
const LONGEST_TITLE = 300;
const TAGS = 3;

function Fact({ name, icon, count: { All, Done } }: { name: string; icon: IconName; count: Count }) {
  const shown = Done === undefined ? number(All) : `${number(Done)}/${number(All)}`;
  return <span className="task-mark" title={name}><Icon name={icon} /><span className="lz-sr">{name}: </span><span className="lz-num" dir="ltr">{shown}</span></span>;
}

/** For a field that somebody has just asked for with a press or a key. */
export const focusOnce = (field: HTMLInputElement | null) => { field?.focus(); };

export interface CardProps {
  task: Task;
  counts: Readonly<Record<string, Count>>;
  facts: readonly string[];
  isCompact: boolean;
  isMoving: boolean;
  isNaming: boolean;
  menu: (task: Task) => MenuEntry[];
  onKey: (task: Task, event: KeyboardEvent) => void;
  onName: (task: Task, title: string | null) => void;
}

/** A task on the board. What it shows is the choice of the reader. */
export const Card = memo(function Card({ task, counts, facts, isCompact, isMoving, isNaming, menu, onKey, onName }: CardProps) {
  const has = (key: string) => facts.includes(key);
  const names = page.View!.Facts;
  const more = isCompact ? [] : Object.entries(names).flatMap(([key, name]) => {
    const count = key === 'subtasks' ? { All: task.Subtasks, Done: task.SubtasksDone } : counts[key];
    return key !== 'blockers' && has(key) && count?.All ? [<Fact key={key} name={name} icon={ICONS[key] ?? 'info'} count={count} />] : [];
  });
  const isBlocked = task.State === 'blocked' || (has('blockers') && Boolean(counts['blockers']?.All));
  const tags = isCompact || !has('tags') ? [] : task.Tags ?? [];
  const head = [
    has('number') ? <TaskNumber key="number" id={task.TaskId} /> : null,
    !isCompact && has('project') && task.ProjectName ? <bdi key="project" className="task-card-project">{task.ProjectName}</bdi> : null,
    isBlocked ? <Badge key="blocked" tone="danger" icon="stop">{text('Blocked')}</Badge> : null,
  ].filter(Boolean);
  const state = [
    has('priority') && task.Priority !== 'none' ? <PriorityMark key="priority" priority={task.Priority} /> : null,
    has('due') && task.DueDate ? <DueText key="due" task={task} /> : null,
    ...more,
    !isCompact && has('estimate') && task.EstimatedMinutes ? <span key="estimate" className="task-mark" title={text('Estimate')}><Icon name="clock" /><span className="lz-sr">{text('Estimate')}: </span><span className="lz-num">{text('Hours', formatNumber(task.EstimatedMinutes / 60, reader, { maximumFractionDigits: 1 }))}</span></span> : null,
  ].filter(Boolean);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the keys come from the link in it, and the menu does the same
    <li className="task-card" data-card={task.TaskId} data-moving={isMoving || undefined} data-late={isOverdue(task) || undefined} data-fixed={task.MayEdit ? undefined : true} onKeyDown={event => onKey(task, event)}>
      <div className="task-card-head">{head}<RowActions record={task.Title} items={menu(task)} /></div>
      {isNaming ? <Naming task={task} onName={onName} /> : <p className="task-title"><a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a></p>}
      {tags.length ? <p className="task-card-tags">{tags.slice(0, TAGS).map(tag => <Badge key={tag}><bdi>{tag}</bdi></Badge>)}{tags.length > TAGS ? <span className="lz-num" dir="ltr">+{number(tags.length - TAGS)}</span> : null}</p> : null}
      {state.length || (has('assignee') && task.AssigneeName) ? (
        <div className="task-card-foot">{state}{has('assignee') && task.AssigneeName ? <span className="task-card-person" title={task.AssigneeName}><span className="lz-sr">{text('Assignee')}: </span><Avatar name={task.AssigneeName} alone /></span> : null}</div>
      ) : null}
    </li>
  );
});

function Naming({ task, onName }: { task: Task; onName: CardProps['onName'] }) {
  const [title, setTitle] = useState(task.Title);
  const save = () => onName(task, title.trim() && title.trim() !== task.Title ? title.trim() : null);
  return (
    <TextInput ref={focusOnce} aria-label={text('Rename')} value={title} maxLength={LONGEST_TITLE} onChange={setTitle} onBlur={save}
      onKeyDown={event => {
        if (event.key === 'Enter') save();
        else if (event.key === 'Escape') onName(task, null);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }} />
  );
}
