/** @jsxImportSource react */
import { addDays, formatDate, weekStart } from '@lozema/core';
import { Button, Callout, EmptyState, SegmentedControl, Skeleton, showToast, Toasts, useAddress, useDateSettings } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, reader } from '../../Shared/page.tsx';
import { may, todayHere } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { Entries } from './Entries.tsx';
import { Sheet, Sums, type Week } from './Sheet.tsx';
import { daysFrom, isOwn, type Entry } from './hours.ts';
import { text, timeChanged, useAnswer } from './time.ts';
import { TimerBar } from './Timer.tsx';

const EntryDialog = lazy(() => import('./EntryDialog.tsx'));
const TimeReview = lazy(() => import('./TimeReview.tsx'));
const TimeReport = lazy(() => import('./TimeReport.tsx'));

const TABS = ['Sheet', ...(may('TaskTimeReview') ? ['Review' as const] : []), 'Report'] as const;
type Tab = 'Sheet' | 'Review' | 'Report';

function MyWeek({ week }: { week: Week }) {
  const { answer, problem, isOld, again } = useAnswer<ServiceResponse & { Entries: Entry[] }>('List', { From: week.first, To: week.last });
  const [isAdding, setAdding] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const move = async (service: 'HandIn' | 'TakeBack', said: string) => {
    setBusy(true);
    try {
      await ask<ServiceResponse>(`Tasks/Time/${service}`, { From: week.first, To: week.last });
      showToast(text(said));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    setBusy(false);
    timeChanged();
  };
  const entries = answer?.Entries ?? [];
  const today = todayHere();
  const add = may('EditOwn') ? <Button icon="plus" onClick={() => setAdding(true)}>{text('Add')}</Button> : null;
  return (
    <>
      {may('EditOwn') ? <TimerBar /> : null}
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : null}
      {answer ? (
        <div className="task-body" aria-busy={isOld}>
          {entries.length ? <>
            <div className="task-tools">
              <Sums entries={entries} />
              <div className="time-buttons">
                {add}
                {entries.some(one => one.State === 'submitted') ? <Button disabled={isBusy} onClick={() => move('TakeBack', 'TakenBack')}>{text('TakeBack')}</Button> : null}
                {entries.some(isOwn) ? <Button variant="main" icon="send" disabled={isBusy} onClick={() => move('HandIn', 'HandedIn')}>{text('HandIn')}</Button> : null}
              </div>
            </div>
            <Sheet entries={entries} week={week} />
            <Entries entries={entries} />
          </> : <EmptyState kind="noData" title={text('EmptyWeek')} text={text('EmptyWeekText')} action={add} />}
        </div>
      ) : problem ? null : <Skeleton shape="record" />}
      {isAdding ? <Suspense><EntryDialog day={week.days.includes(today) || week.first > today ? today : week.first} onClose={() => setAdding(false)} /></Suspense> : null}
    </>
  );
}

function TimeTracking() {
  const [address, setTab] = useAddress('tab');
  const [day, setDay] = useAddress('day');
  const { weekStart: firstDay = 0 } = useDateSettings();
  const tab: Tab = TABS.includes(address as Tab) ? (address as Tab) : 'Sheet';
  const today = todayHere();
  const first = weekStart(day && /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : today, firstDay);
  const week: Week = { first, last: addDays(first, 6), days: daysFrom(first) };
  const isNow = week.days.includes(today);
  return (
    <>
      <div className="task-tools">
        <div className="host-tabs"><SegmentedControl label={text('Views')} value={tab} items={TABS.map(value => ({ value, text: text(value) }))} onChange={value => setTab(value === 'Sheet' ? null : value)} /></div>
        {tab === 'Report' ? null : (
          <div className="time-week">
            <Button icon="back" aria-label={text('Before')} onClick={() => setDay(addDays(first, -7))} />
            <h2><bdi className="lz-num" dir="ltr">{formatDate(week.first, reader)} – {formatDate(week.last, reader)}</bdi></h2>
            <Button icon="next" aria-label={text('After')} disabled={isNow || first > today} onClick={() => setDay(addDays(first, 7))} />
            {isNow ? null : <Button variant="quiet" onClick={() => setDay(null)}>{text('ThisWeek')}</Button>}
          </div>
        )}
      </div>
      {tab === 'Sheet' ? <MyWeek week={week} /> : <Suspense fallback={<Skeleton shape="record" />}>{tab === 'Review' ? <TimeReview week={week} /> : <TimeReport />}</Suspense>}
      <OpenTask onChanged={timeChanged} />
      <Toasts />
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<TimeTracking />));
