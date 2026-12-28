/** @jsxImportSource react */
import { formatDate, fromMoment } from '@lozema/core';
import { Badge, Button, Callout, CloseButton, Combobox, DateRangePicker, Dialog, EmptyState, Field, RelativeTime, showToast, Skeleton, Toasts, type ComboItem, type DateRange } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, pageData, reader, Refusal, zone } from '../Shared/page.tsx';
import { choices, text, type StandIn, type Waiting } from './approvals.ts';
import { DecideDialog } from './DecideDialog.tsx';

/* The first day that can be chosen. */
const TODAY = fromMoment(new Date().toISOString(), zone).date;
const { MayDecide } = pageData<{ MayDecide: boolean }>();
type StandIns = ServiceResponse & { StandIns: StandIn[] };

function Problem({ message, onAgain }: { message: string; onAgain: () => void }) {
  return <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={onAgain}>{text('Again')}</Button>} announce>{message}</Callout>;
}

function WaitingList() {
  const [found, setFound] = useState<Waiting[]>();
  const [problem, setProblem] = useState<string>();
  const [asked, setAsked] = useState<Waiting | null>(null);
  const read = useCallback(() => ask<ServiceResponse & { Decisions: Waiting[] }>('Approvals/Approval/Waiting', {}).then(answer => { setFound(answer.Decisions); setProblem(undefined); }, (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);
  return (
    <section className="host-card" aria-label={text('Waiting')}>
      <div className="host-card-head"><h2>{text('Waiting')}</h2></div>
      {problem ? <Problem message={problem} onAgain={read} /> : !found ? <Skeleton /> : found.length ? (
        <ul className="task-brief">{found.map(one => (
          <li key={`${one.ApprovalId}.${one.Position}`} data-approval={one.ApprovalId}>
            <div className="task-what">
              {one.Address ? <a href={resolveUrl(`~${one.Address}#approvals`)}><bdi>{one.Title}</bdi></a> : <bdi>{one.Title}</bdi>}
              <p className="task-facts"><span>{text('AskedBy', one.AskedBy)}</span><RelativeTime value={one.InsertDate} />{one.ForName ? <Badge>{text('ForSomebody', one.ForName)}</Badge> : null}</p>
              {one.Note ? <p className="task-about"><bdi>{one.Note}</bdi></p> : null}
            </div>
            <Button size="sm" variant="main" aria-label={`${text('Decide')}: ${one.Title}`} onClick={() => setAsked(one)}>{text('Decide')}</Button>
          </li>
        ))}</ul>
      ) : <EmptyState kind="noData" level={3} title={text('NoneWaiting')} text={text('NoneWaitingText')} />}
      {asked ? <DecideDialog approvalId={asked.ApprovalId} position={asked.Position} title={asked.Title} note={asked.Note} onClose={() => setAsked(null)} onDone={() => { setAsked(null); void read(); }} /> : null}
    </section>
  );
}

function StandInDialog({ onClose, onDone }: { onClose: () => void; onDone: (all: StandIn[]) => void }) {
  const [people, setPeople] = useState<ComboItem[]>();
  const [person, setPerson] = useState<string | null>(null);
  const [days, setDays] = useState<DateRange>({ from: null, to: null });
  const [problem, setProblem] = useState<{ field: 'person' | 'days'; message: string }>();
  useEffect(() => { choices('StandInPeople', {}).then(setPeople, (error: Error) => { showToast(error.message, { tone: 'danger' }); onClose(); }); }, [onClose]);
  const save = async () => {
    if (!person) { setProblem({ field: 'person', message: text('PersonNeeded') }); return; }
    if (!days.from || !days.to) { setProblem({ field: 'days', message: text('DaysNeeded') }); return; }
    try {
      onDone((await ask<StandIns>('Approvals/Approval/AddStandIn', { StandInUserId: Number(person), FromDate: days.from, ToDate: days.to, TimeZone: zone })).StandIns);
      showToast(text('StandInSaved'));
    } catch (error) {
      setProblem({ field: error instanceof Refusal && error.field === 'StandInUserId' ? 'person' : 'days', message: (error as Error).message });
    }
  };
  return (
    <Dialog open title={text('AddStandIn')} dirty={person !== null} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" disabled={!people}>{text('AddStandIn')}</Button></>}>
      <div className="host-ask">
        {people ? <>
          <Field label={text('Person')} required error={problem?.field === 'person' ? problem.message : null}><Combobox items={people} value={person} onChange={value => { setPerson(value); setProblem(undefined); }} /></Field>
          <Field group label={text('Days')} required error={problem?.field === 'days' ? problem.message : null}><DateRangePicker value={days} presets={[]} min={TODAY} maxDays={366} onChange={value => { setDays(value); setProblem(undefined); }} /></Field>
        </> : <Skeleton />}
      </div>
    </Dialog>
  );
}

function StandInList() {
  const [found, setFound] = useState<StandIn[]>();
  const [problem, setProblem] = useState<string>();
  const [isAdding, setAdding] = useState(false);
  const [me, setMe] = useState<number>();
  const read = useCallback(() => ask<StandIns & { Me: number }>('Approvals/Approval/StandIns', {}).then(answer => { setFound(answer.StandIns); setMe(answer.Me); setProblem(undefined); }, (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);
  const end = async (one: StandIn) => {
    try {
      setFound((await ask<StandIns>('Approvals/Approval/RemoveStandIn', { StandInId: one.StandInId })).StandIns);
      showToast(text('StandInEnded'));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  return (
    <section className="host-card" aria-label={text('StandIns')}>
      <div className="host-card-head"><h2>{text('StandIns')}</h2>{MayDecide ? <Button size="sm" icon="plus" onClick={() => setAdding(true)}>{text('AddStandIn')}</Button> : null}</div>
      <p className="task-about">{text('StandInsText')}</p>
      {problem ? <Problem message={problem} onAgain={read} /> : !found ? <Skeleton /> : found.length ? (
        <ul className="task-brief">{found.map(one => (
          <li key={one.StandInId}>
            <div className="task-what">
              <strong><bdi>{one.UserId === me ? text('StandInOne', one.StandInName) : text('StandInFor', one.UserName)}</bdi></strong>
              <p className="task-facts"><span className="lz-num lz-ltr">{formatDate(one.FromDate.slice(0, 10), reader)} – {formatDate(one.ToDate.slice(0, 10), reader)}</span>{one.IsNow ? <Badge tone="success">{text('IsNow')}</Badge> : null}</p>
            </div>
            {one.UserId === me ? <Button size="sm" aria-label={text('End', one.StandInName)} onClick={() => end(one)}>{text('EndShort')}</Button> : null}
          </li>
        ))}</ul>
      ) : <p>{text('NoStandIns')}</p>}
      {isAdding ? <StandInDialog onClose={() => setAdding(false)} onDone={all => { setFound(all); setAdding(false); }} /> : null}
    </section>
  );
}

const place = document.getElementById('approvals')!;
place.className = 'task-halves';
createRoot(place).render(inPage(<><WaitingList /><StandInList /><Toasts /></>));
