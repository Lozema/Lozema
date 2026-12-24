/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Badge, Checkbox, RowActions, type Tone } from '@lozema/react';
import { lazy, Suspense, useState } from 'react';
import { reader } from '../../Shared/page.tsx';
import { may, page } from '../client.ts';
import { Facts } from '../parts.tsx';
import { hoursOf, isOwn, sumOf, type Entry, type TimeState } from './hours.ts';
import { text } from './time.ts';

const EntryDialog = lazy(() => import('./EntryDialog.tsx'));
const DeleteDialog = lazy(() => import('./DeleteDialog.tsx'));

export const Hours = ({ minutes }: { minutes: number }) => <bdi className="lz-num" dir="ltr">{hoursOf(minutes)}</bdi>;
const TONES: Record<TimeState, Tone> = { open: 'neutral', submitted: 'info', approved: 'success', returned: 'warning' };
/** `Tuesday 22/12/2026` */
const weekday = new Intl.DateTimeFormat(reader.language, { weekday: 'long', timeZone: 'UTC' });
export const dayName = (day: string): string => weekday.format(new Date(`${day.slice(0, 10)}T00:00Z`));

/** What may be tried. The server decides. */
const mayChange = (entry: Entry) => (entry.UserId === page.Me ? may('EditOwn') && isOwn(entry) : may('TaskTimeCorrect') && !isOwn(entry));

interface Props {
  entries: readonly Entry[];
  /** On the page of one task its name is known, and whose hours they are is not. */
  isOfTask?: boolean;
  chosen?: ReadonlySet<number> | undefined;
  onChoose?: ((id: number, isOn: boolean) => void) | undefined;
}

/** Hours by day, the newest first, each with what can be done with it. */
export function Entries({ entries, isOfTask = false, chosen, onChoose }: Props) {
  const [asking, setAsking] = useState<{ what: 'change' | 'delete'; entry: Entry } | null>(null);
  const nameOf = (entry: Entry) => (isOfTask ? entry.UserName : (entry.Title ?? text('HiddenTask')));
  const Title = isOfTask ? 'h2' : 'h3';
  const days = [...new Set(entries.map(entry => entry.Day.slice(0, 10)))];
  return (
    <>
      {days.map(day => {
        const some = entries.filter(entry => entry.Day.startsWith(day));
        return (
          <section key={day} className="time-day" data-day={day}>
            <Title>{dayName(day)} <bdi className="lz-num" dir="ltr">{formatDate(day, reader)}</bdi> <span className="task-count"><Hours minutes={sumOf(some)} /></span></Title>
            <ul className="task-list">
              {some.map(entry => (
                <li key={entry.TimeEntryId} className="time-entry" data-entry={entry.TimeEntryId}>
                  {onChoose && entry.State === 'submitted' ? <Checkbox label={<span className="lz-sr">{text('Choose', nameOf(entry))}</span>} checked={chosen?.has(entry.TimeEntryId) ?? false} onChange={isOn => onChoose(entry.TimeEntryId, isOn)} /> : null}
                  <div className="task-what">
                    <span className="task-title">{!isOfTask && entry.TaskId ? <a href={`?task=${entry.TaskId}`}><bdi>{entry.Title}</bdi></a> : <bdi>{nameOf(entry)}</bdi>}</span>
                    <Facts>
                      {!isOfTask && entry.ProjectName ? <bdi>{entry.ProjectName}</bdi> : null}
                      {entry.Note ? <bdi>{entry.Note}</bdi> : null}
                      {entry.IsBillable ? <span>{text('Billable')}</span> : null}
                      {entry.ByTimer ? <span>{text('ByTimer')}</span> : null}
                    </Facts>
                    {entry.State === 'returned' && entry.ReviewNote ? <p className="time-reason"><bdi>{entry.ReviewerName}</bdi>: <bdi>{entry.ReviewNote}</bdi></p> : null}
                  </div>
                  <div className="task-state"><Badge tone={TONES[entry.State]}>{text(`State_${entry.State}`)}</Badge><strong><Hours minutes={entry.Minutes} /></strong></div>
                  {mayChange(entry) ? <RowActions record={`${nameOf(entry)} ${hoursOf(entry.Minutes)}`} items={[{ text: text('Change'), icon: 'edit', onSelect: () => setAsking({ what: 'change', entry }) }, { text: text('Delete'), icon: 'trash', danger: true, onSelect: () => setAsking({ what: 'delete', entry }) }]} /> : <span />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {asking ? <Suspense>{asking.what === 'change' ? <EntryDialog entry={asking.entry} onClose={() => setAsking(null)} /> : <DeleteDialog entry={asking.entry} name={nameOf(asking.entry)} onClose={() => setAsking(null)} />}</Suspense> : null}
    </>
  );
}
