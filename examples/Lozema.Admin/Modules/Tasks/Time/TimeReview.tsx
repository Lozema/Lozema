/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Button, Callout, CloseButton, Dialog, EmptyState, Field, showToast, Skeleton, TextArea, useAddress } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask, reader } from '../../Shared/page.tsx';
import { Entries, Hours } from './Entries.tsx';
import { Sheet, Sums, type Week } from './Sheet.tsx';
import { hoursOf, sumOf, type Entry, type TimePerson } from './hours.ts';
import { text, timeChanged, useAnswer } from './time.ts';

function ReturnDialog({ name, onClose, onReturn }: { name: string; onClose: () => void; onReturn: (reason: string) => Promise<unknown> }) {
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const send = async () => {
    if (!reason.trim()) return setProblem(text('ReasonNeeded'));
    setBusy(true);
    try {
      await onReturn(reason);
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open size="sm" title={text('Return')} dirty={reason !== ''} onClose={onClose} onSubmit={send} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('Return')}</Button></>}>
      <p className="task-about"><bdi>{name}</bdi></p>
      <Field label={text('Reason')} hint={text('ReasonHint')} required error={problem}><TextArea rows={3} maxLength={500} value={reason} onChange={value => { setReason(value); setProblem(undefined); }} /></Field>
    </Dialog>
  );
}

/** One person's week. What waits is chosen at first, so that a week in order needs one press. */
function PersonWeek({ person, week }: { person: TimePerson; week: Week }) {
  const { answer, problem, isOld, again } = useAnswer<ServiceResponse & { Entries: Entry[] }>('List', { From: week.first, To: week.last, UserId: person.UserId });
  const [left, setLeft] = useState<ReadonlySet<number>>(new Set());
  const [isReturning, setReturning] = useState(false);
  const [isBusy, setBusy] = useState(false);
  if (!answer) return problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : <Skeleton shape="record" />;
  const entries = answer.Entries;
  const waiting = entries.filter(one => one.State === 'submitted');
  const chosen = waiting.filter(one => !left.has(one.TimeEntryId));
  /* With the versions that are on the screen, so nobody approves what was changed since. */
  const review = async (IsApproved: boolean, Reason?: string) => {
    await ask<ServiceResponse>('Tasks/Time/Review', { UserId: person.UserId, IsApproved, Reason, Keys: chosen.map(({ TimeEntryId, Version }) => ({ TimeEntryId, Version })) });
    setReturning(false);
    showToast(text(IsApproved ? 'Approved' : 'Returned', hoursOf(sumOf(chosen))));
    timeChanged();
  };
  const approve = async () => {
    setBusy(true);
    try {
      await review(true);
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
      again();
    }
    setBusy(false);
  };
  return (
    <div className="task-body" aria-busy={isOld}>
      <div className="task-tools">
        <Sums entries={entries} />
        {waiting.length ? (
          <div className="time-buttons">
            <Button disabled={isBusy || isOld || !chosen.length} onClick={() => setReturning(true)}>{text('Return')}</Button>
            <Button variant="main" icon="check" busy={isBusy} disabled={isOld || !chosen.length} onClick={approve}>{text('Approve', hoursOf(sumOf(chosen)))}</Button>
          </div>
        ) : null}
      </div>
      {entries.length ? <>
        <Sheet entries={entries} week={week} />
        <Entries entries={entries} chosen={new Set(chosen.map(one => one.TimeEntryId))} onChoose={(id, isOn) => setLeft(now => { const next = new Set(now); if (isOn) next.delete(id); else next.add(id); return next; })} />
      </> : <EmptyState kind="noData" level={3} title={text('EmptyWeek')} />}
      {isReturning ? <ReturnDialog name={person.Name} onClose={() => setReturning(false)} onReturn={reason => review(false, reason)} /> : null}
    </div>
  );
}

/** The people whose hours the person reviews, and the week of one of them. */
export default function TimeReview({ week }: { week: Week }) {
  const [address, setPerson] = useAddress('person');
  const [, setDay] = useAddress('day');
  const { answer, problem, isOld, again } = useAnswer<ServiceResponse & { People: TimePerson[] }>('People', { From: week.first, To: week.last });
  if (!answer) return problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : <Skeleton shape="record" />;
  const { People: people } = answer;
  const person = people.find(one => String(one.UserId) === address);
  if (!people.length) return <EmptyState kind="noData" title={text('NobodyToReview')} text={text('NobodyToReviewText')} />;
  return (
    <div className="time-review" aria-busy={isOld}>
      <ul className="task-list" aria-label={text('People')}>
        {people.map(one => {
          const isElsewhere = Boolean(one.OldestWaiting && (one.OldestWaiting < week.first || one.OldestWaiting.slice(0, 10) > week.last));
          return (
            <li key={one.UserId} data-person={one.UserId}>
              <button type="button" className="time-person" aria-pressed={one === person} onClick={() => setPerson(String(one.UserId))}>
                <strong><bdi>{one.Name}</bdi></strong>
                <span><Hours minutes={one.Minutes} />{one.Waiting ? <> · {text('WaitingHere')} <Hours minutes={one.Waiting} /></> : null}</span>
              </button>
              {isElsewhere ? <Button size="sm" variant="quiet" onClick={() => { setPerson(String(one.UserId)); setDay(one.OldestWaiting!.slice(0, 10)); }}>{text('WaitingSince')} <bdi className="lz-num" dir="ltr">{formatDate(one.OldestWaiting!, reader)}</bdi></Button> : null}
            </li>
          );
        })}
      </ul>
      {person ? <section aria-label={person.Name}><PersonWeek key={`${person.UserId} ${week.first}`} person={person} week={week} /></section> : <EmptyState kind="noData" title={text('ChoosePerson')} />}
    </div>
  );
}
