/** @jsxImportSource react */
import { arrowStep, isRtl } from '@lozema/core';
import { announce, Button, Callout, EmptyState, Icon, ProgressBar, RowActions, showToast, type MenuEntry } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { AddLine } from '../AddLine.tsx';
import { taskActions, taskMenu, TaskDialogs, type Asking } from '../actions.tsx';
import { may, onNewTask, turnedStatus } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';
import { PartProblem } from '../partProblem.tsx';
import { DueText, Facts, number, PriorityMark, StatusBadge, TaskNumber, text as shared } from '../parts.tsx';
import { refused, taskLink, usePart } from '../usePart.ts';
import { asTask, beside, counted, isOpen, shown, type Subtask } from './tree.ts';

interface Tree extends ServiceResponse { Tasks: Subtask[]; IsCut: boolean }

const TaskPicker = lazy(() => import('../TaskPicker.tsx'));
const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskSubtasks.${key}`), ...values);
/** A large tree opens with its first level, and a long list in pieces. */
const LARGE = 100;
const AT_ONCE = 200;

/** The tree under a task. Everything here is stored at once, and each task keeps its own people, dates and priority. */
export default function Subtasks({ task: { Entity: { TaskId, Version, ProjectId }, Rights: rights }, reload }: PartProps) {
  const { found, problem, load, act } = usePart<Tree>('Tasks/Subtask/Tree', TaskId, Version, reload);
  const [closed, setClosed] = useState<ReadonlySet<number>>();
  const [most, setMost] = useState(AT_ONCE);
  const [under, setUnder] = useState<number | null>(null);
  const [isChoosing, setChoosing] = useState(false);
  const [asking, setAsking] = useState<Asking>(null);
  const list = useRef<HTMLUListElement>(null);
  const focusOn = useRef<number>(undefined);
  useEffect(() => onNewTask(load), [load]);
  /* A moved row is a new element in some browsers, so the keys would lose it. */
  useEffect(() => {
    if (focusOn.current === undefined) return;
    list.current?.querySelector<HTMLElement>(`[data-task="${focusOn.current}"] .task-title a`)?.focus();
    focusOn.current = undefined;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- the row is there once the new answer is drawn
  }, [found]);
  if (!found) return <PartProblem problem={problem} onAgain={load} />;

  const { Tasks: tasks } = found;
  const parents = new Set(tasks.map(task => task.ParentId));
  const hidden = closed ?? (tasks.length > LARGE ? new Set(tasks.filter(task => parents.has(task.TaskId)).map(task => task.TaskId)) : new Set<number>());
  const rows = shown(tasks, hidden);
  const { done, all } = counted(tasks);
  const canAdd = rights.MayEdit && may('Create');
  const actions = taskActions(() => { load(); reload(); });

  const toggle = (task: Subtask, isClosed: boolean) => setClosed(new Set(isClosed ? [...hidden, task.TaskId] : [...hidden].filter(one => one !== task.TaskId)));
  const add = async (parent: number, title: string) => {
    const isAdded = await act('Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: title, ParentId: parent, ProjectId } }, text('Added'));
    if (isAdded && parent !== TaskId) setClosed(new Set([...hidden].filter(one => one !== parent)));
    return isAdded;
  };
  const place = async (task: Subtask, by: -1 | 1) => {
    const { before, after } = beside(tasks, task);
    const next = by < 0 ? before : after;
    if (!next) return;
    focusOn.current = task.TaskId;
    if (await act('Tasks/Task/Move', { Move: { TaskId: task.TaskId, ...(by < 0 ? { BeforeId: next.TaskId } : { AfterId: next.TaskId }) } })) announce(text(by < 0 ? 'WentUp' : 'WentDown', task.Title, next.Title));
  };
  /** Under another task, or under none. */
  const hang = (task: Subtask, parent: number | null, said?: string) => {
    focusOn.current = task.TaskId;
    if (parent !== null) setClosed(new Set([...hidden].filter(one => one !== parent)));
    return act('Tasks/Task/Update', { TaskId: task.TaskId, Version: task.Version, Entity: { ParentId: parent } }, said);
  };
  const outOf = (task: Subtask) => { const above = tasks.find(one => one.TaskId === task.ParentId); return above ? (above.ParentId ?? TaskId) : null; };
  const onKeyDown = (event: KeyboardEvent, task: Subtask) => {
    const sideways = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    if (event.altKey && task.MayEdit) {
      const { before } = beside(tasks, task);
      const out = outOf(task);
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') void place(task, event.key === 'ArrowUp' ? -1 : 1);
      else if (sideways === 1) { if (before) void hang(task, before.TaskId); }
      else if (sideways === -1) { if (out !== null) void hang(task, out); }
      else return;
      event.preventDefault();
    } else if (!event.altKey && !event.ctrlKey && !event.metaKey && sideways && parents.has(task.TaskId)) {
      event.preventDefault();
      toggle(task, sideways === -1);
    }
  };
  const menu = (task: Subtask): MenuEntry[] => {
    if (!task.MayEdit) return [];
    const { before, after } = beside(tasks, task);
    const out = outOf(task);
    return [
      { text: shared('Up'), icon: 'up', shortcut: 'Alt ↑', disabled: !before, onSelect: () => place(task, -1) },
      { text: shared('Down'), icon: 'down', shortcut: 'Alt ↓', disabled: !after, onSelect: () => place(task, 1) },
      ...(before ? [{ text: text('Under', before.Title), onSelect: () => hang(task, before.TaskId) }] : []),
      ...(out === null ? [] : [{ text: text('Out'), onSelect: () => hang(task, out) }]),
      { text: text('Free'), onSelect: () => hang(task, null, text('Freed', task.Title)) },
      ...(may('Create') ? [{ text: text('AddHere'), icon: 'plus' as const, onSelect: () => setUnder(task.TaskId) }] : []),
      'separator',
      ...taskMenu(asTask(task), actions, setAsking),
    ];
  };

  const row = (task: Subtask) => {
    const one = asTask(task);
    const hasBelow = parents.has(task.TaskId);
    const isClosed = hidden.has(task.TaskId);
    const isDone = !isOpen(task);
    return (
      <li key={task.TaskId} className="task-row task-branch" data-task={task.TaskId} data-done={isDone || undefined} style={{ '--lz-value': task.Level - 1 }}>
        {hasBelow ? <button type="button" className="task-fold" aria-expanded={!isClosed} aria-label={text(isClosed ? 'Expand' : 'Collapse', task.Title)} onClick={() => toggle(task, !isClosed)}><Icon name="down" /></button> : <span className="task-fold" />}
        <button type="button" className="task-turn" aria-pressed={isDone} aria-label={shared(isDone ? 'Reopen' : 'Complete', task.Title)} disabled={!task.MayEdit || !turnedStatus(one)} onClick={() => actions.turn([one])}><Icon name="check" /></button>
        <div className="task-what">
          {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the keys belong to the link inside */}
          <span className="task-title" onKeyDown={event => onKeyDown(event, task)}><a href={taskLink(task.TaskId)} aria-keyshortcuts={task.MayEdit ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight' : undefined}><bdi>{task.Title}</bdi></a></span>
          <Facts>
            <TaskNumber id={task.TaskId} />
            {task.Level > 1 ? <span className="lz-sr">{text('Level', number(task.Level))}</span> : null}
            {task.AssigneeName ? <bdi>{task.AssigneeName}</bdi> : null}
          </Facts>
        </div>
        <div className="task-state"><DueText task={one} /><PriorityMark priority={task.Priority} /><StatusBadge task={one} /></div>
        {task.MayEdit ? <RowActions record={task.Title} items={menu(task)} /> : <span />}
        {under === task.TaskId ? <AddLine label={text('AddUnder', task.Title)} onAdd={title => add(task.TaskId, title)} onLeave={() => setUnder(null)} /> : null}
      </li>
    );
  };
  const choose = async (ids: number[]) => {
    setChoosing(false);
    try {
      const { Failed } = await ask<ServiceResponse & { Failed: { Message: string }[] }>('Tasks/Task/UpdateMany', { TaskIds: ids, Entity: { ParentId: TaskId } });
      if (Failed.length) showToast([...new Set(Failed.map(one => one.Message))].slice(0, 3).join(' '), { tone: 'danger' });
    } catch (error) {
      refused(error);
    }
    load();
    reload();
  };
  return (
    <div className="task-part">
      {problem ? <PartProblem problem={problem} onAgain={load} /> : null}
      {all ? <ProgressBar label={text('DoneOf', number(done), number(all))} value={done} max={all} /> : null}
      {found.IsCut ? <Callout title={text('IsCut', number(tasks.length))} /> : null}
      {rows.length ? <ul ref={list} className="task-list" aria-label={text('Title')}>{rows.slice(0, most).map(row)}</ul> : <EmptyState kind="noData" level={3} title={text('Nothing')} text={text(canAdd ? 'NothingText' : 'NothingToSee')} />}
      {rows.length > most ? <Button onClick={() => setMost(most + AT_ONCE)}>{shared('More')}</Button> : null}
      {canAdd ? <AddLine label={text('AddTo')} onAdd={title => add(TaskId, title)} /> : null}
      {rights.MayEdit ? <div><Button size="sm" variant="quiet" onClick={() => setChoosing(true)}>{text('ChooseExisting')}</Button></div> : null}
      {isChoosing ? <Suspense><TaskPicker title={text('ChooseTasks')} blocked={one => (one.TaskId === TaskId ? text('IsThis') : tasks.some(other => other.TaskId === one.TaskId) ? text('IsHere') : one.MayEdit === false ? text('MayNot') : undefined)} onChoose={some => choose(some.map(one => one.TaskId))} onClose={() => setChoosing(false)} /></Suspense> : null}
      <TaskDialogs asking={asking} actions={actions} onClose={() => setAsking(null)} />
    </div>
  );
}
