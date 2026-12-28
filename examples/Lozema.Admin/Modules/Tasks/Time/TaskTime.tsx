/** @jsxImportSource react */
import { Button, Callout, EmptyState, ProgressBar, Skeleton } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useState } from 'react';
import type { PartProps } from '../Page/parts.ts';
import { Entries, Hours } from './Entries.tsx';
import { hoursOf, sumOf, type Entry } from './hours.ts';
import { text, useAnswer } from './time.ts';
import { TimerBar } from './Timer.tsx';

const EntryDialog = lazy(() => import('./EntryDialog.tsx'));
interface OfTask extends ServiceResponse { Entries: Entry[]; Minutes: number; MayRecord: boolean }

/** The hours of one task: the timer, the sum against the estimate, and the single entries that the reader may see. */
export default function TaskTime({ task: { Entity: { TaskId, Title, EstimatedMinutes: estimated } } }: PartProps) {
  const { answer, problem, again } = useAnswer<OfTask>('OfTask', { TaskId });
  const [isAdding, setAdding] = useState(false);
  if (!answer) return problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : <Skeleton />;
  const others = answer.Minutes - sumOf(answer.Entries);
  return (
    <div className="time-task">
      <TimerBar task={answer.MayRecord ? TaskId : undefined} />
      <dl className="time-sums">
        <div><dt>{text('Actual')}</dt><dd><Hours minutes={answer.Minutes} /></dd></div>
        <div><dt>{text('Estimated')}</dt><dd>{estimated ? <Hours minutes={estimated} /> : text('NoEstimate')}</dd></div>
        {estimated ? <div><dt>{text(answer.Minutes > estimated ? 'Over' : 'Left')}</dt><dd><Hours minutes={Math.abs(estimated - answer.Minutes)} /></dd></div> : null}
      </dl>
      {estimated && answer.Minutes <= estimated ? <ProgressBar label={text('OfEstimate')} value={answer.Minutes} max={estimated} /> : null}
      {answer.MayRecord ? <div><Button icon="plus" onClick={() => setAdding(true)}>{text('Add')}</Button></div> : null}
      {answer.Entries.length ? <Entries isOfTask entries={answer.Entries} /> : <EmptyState kind="noData" level={3} title={text('NoEntries')} text={text(others ? 'OnlyOthers' : 'NoEntriesText')} />}
      {answer.Entries.length && others ? <p className="task-about">{text('Others', hoursOf(others))}</p> : null}
      {isAdding ? <Suspense><EntryDialog task={{ TaskId, Title }} onClose={() => setAdding(false)} /></Suspense> : null}
    </div>
  );
}
