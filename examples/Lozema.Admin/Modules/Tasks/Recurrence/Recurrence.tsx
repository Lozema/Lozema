/** @jsxImportSource react */
import { Badge, Button, Callout, ConfirmDialog, EmptyState } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useState } from 'react';
import { may, type State, type Task } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';
import { PartProblem } from '../partProblem.tsx';
import { taskLink, usePart } from '../usePart.ts';
import { dayText, factsOf, text, weekday, type Rule } from './rule.ts';

/** RecurrenceResponse of the server. */
interface Series extends ServiceResponse {
  Rule?: Rule;
  DaysAhead: number;
  IsPaused: boolean;
  IsOver: boolean;
  Problem?: string;
  Version?: number;
  ActorName?: string;
  Past: { Day: string; IsSkipped: boolean; TaskId?: number; State?: State; DueDate?: string }[];
  Next: { Day: string; DueDate: string }[];
  MayEdit: boolean;
}
const RuleDialog = lazy(() => import('./RuleDialog.tsx'));
/** What the other tasks can take over from this one. Its dates follow the rule, and its status is its own. */
const TAKEN = ['Title', 'Description', 'Priority', 'AssigneeId', 'AssigneeIds', 'ReviewerIds', 'FollowerIds', 'EstimatedMinutes', 'Tags'] as const satisfies (keyof Task)[];

/** Of the next dates. The rule says the rest. */
const SHOWN = 5;

/** When the task comes again, what was made and what is next. */
export default function Recurrence({ task: { Entity: task }, reload }: PartProps) {
  const { TaskId, Version } = task;
  const { found, problem, load, act } = usePart<Series>('Tasks/Recurrence/Of', TaskId, Version, reload);
  const [asked, setAsked] = useState<'rule' | 'stop' | null>(null);
  if (!found) return <PartProblem problem={problem} onAgain={load} />;
  const { Rule: rule } = found;
  const due = task.DueDate?.slice(0, 10);
  const canSet = found.MayEdit && may('Create');
  const day = (value: string) => <>{weekday(new Date(`${value.slice(0, 10)}T00:00Z`).getUTCDay())} <bdi className="lz-num" dir="ltr">{dayText(value)}</bdi></>;
  const apply = (Scope: 'following' | 'all') => act('Tasks/Recurrence/Change', { TaskId, Version, Scope, Entity: Object.fromEntries(TAKEN.map(field => [field, task[field] ?? null])) }, text('Applied'));
  const isLast = found.Past[0]?.TaskId === TaskId;
  return (
    <div className="task-part">
      {problem ? <PartProblem problem={problem} onAgain={load} /> : null}
      {!rule ? <EmptyState kind="noData" level={3} title={text('Nothing')} text={canSet ? text(due ? 'NothingText' : 'NeedsDue') : undefined} action={canSet && due ? <Button variant="main" onClick={() => setAsked('rule')}>{text('Repeat')}</Button> : undefined} /> : <>
        {found.Problem ? <Callout tone="danger" title={text('Problem')}>{text('ProblemText', found.ActorName ?? '—')}</Callout> : null}
        {found.IsPaused ? <Callout tone="warning" title={text('Paused')} /> : found.IsOver ? <Callout title={text('Over')} /> : null}
        <dl className="host-facts">{factsOf(rule).map(([name, value]) => <div key={name}><dt>{name}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>
        {found.MayEdit ? <div className="task-buttons">
          {canSet ? <Button icon="edit" onClick={() => setAsked('rule')}>{text('Change')}</Button> : null}
          {found.IsOver ? null : <Button onClick={() => act('Tasks/Recurrence/Pause', { TaskId, Pause: !found.IsPaused })}>{text(found.IsPaused ? 'Resume' : 'Pause')}</Button>}
          <Button variant="quiet" onClick={() => setAsked('stop')}>{text('Stop')}</Button>
        </div> : null}
        {found.IsPaused || found.IsOver ? null : (
          <section className="task-checklist" aria-labelledby="recurrence-next">
            <h3 id="recurrence-next" className="task-label">{text('Next')}</h3>
            {found.Next.length ? <ul className="task-records">{found.Next.slice(0, SHOWN).map(one => (
              <li key={one.Day}>
                <div>{day(one.DueDate)}</div>
                {canSet ? <>
                  <Button size="sm" variant="quiet" aria-label={text('SkipDay', dayText(one.DueDate))} onClick={() => act('Tasks/Recurrence/Skip', { TaskId, Day: one.Day.slice(0, 10) })}>{text('Skip')}</Button>
                  <Button size="sm" variant="quiet" aria-label={text('MakeDay', dayText(one.DueDate))} onClick={() => act('Tasks/Recurrence/MakeEarly', { TaskId, Day: one.Day.slice(0, 10) }, text('Made'))}>{text('Make')}</Button>
                </> : null}
              </li>
            ))}</ul> : <p className="lz-soft">{text(rule.AfterCompletion ? 'NextLater' : 'NoNext')}</p>}
          </section>
        )}
        {found.Past.length > 1 || !isLast ? (
          <section className="task-checklist" aria-labelledby="recurrence-past">
            <h3 id="recurrence-past" className="task-label">{text('Past')}</h3>
            <ul className="task-records">{found.Past.map(one => (
              <li key={one.Day}>
                <div>{one.TaskId && one.TaskId !== TaskId ? <a href={taskLink(one.TaskId)}>{day(one.DueDate ?? one.Day)}</a> : day(one.DueDate ?? one.Day)}</div>
                {one.TaskId === TaskId ? <Badge tone="info">{text('IsThis')}</Badge> : null}
                {one.IsSkipped ? <Badge>{text('Skipped')}</Badge> : one.TaskId ? null : <span className="lz-soft">{text('Hidden')}</span>}
              </li>
            ))}</ul>
          </section>
        ) : null}
        {canSet ? (
          <section className="task-checklist" aria-labelledby="recurrence-series">
            <h3 id="recurrence-series" className="task-label">{text('Series')}</h3>
            <p className="lz-soft">{text('SeriesText')}</p>
            <div className="task-buttons">
              <Button size="sm" onClick={() => apply('following')}>{text('Following')}</Button>
              <Button size="sm" onClick={() => apply('all')}>{text('All')}</Button>
              {task.State === 'done' || task.State === 'cancelled' ? null : <Button size="sm" variant="quiet" onClick={() => act('Tasks/Recurrence/Skip', { TaskId }, text('SkippedThis'))}>{text('SkipThis')}</Button>}
            </div>
          </section>
        ) : null}
      </>}
      {asked === 'rule' ? <Suspense><RuleDialog taskId={TaskId} due={(rule?.From ?? due)!.slice(0, 10)} saved={rule ? { rule, ahead: found.DaysAhead, version: found.Version! } : null} onClose={() => setAsked(null)} onSaved={() => { setAsked(null); load(); reload(); }} /></Suspense> : null}
      {asked === 'stop' ? <ConfirmDialog open danger title={text('StopOne')} confirmText={text('Stop')} onCancel={() => setAsked(null)} onConfirm={async () => { setAsked(null); await act('Tasks/Recurrence/Remove', { TaskId }, text('Stopped')); }}>{text('StopMeaning')}</ConfirmDialog> : null}
    </div>
  );
}
