/** @jsxImportSource react */
import { Button, Callout, showToast } from '@lozema/react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import type { TimerQuestion } from './TimerDialogs.tsx';
import { clockOf, type TimerNow } from './hours.ts';
import { startTimer, text, timeChanged, useAnswer, type TimerAnswer } from './time.ts';

const failed = (error: unknown) => { showToast((error as Error).message, { tone: 'danger' }); };

/** Counts on from what the server said. The clock of the device only moves it, and never decides how long it was. */
function Clock({ timer }: { timer: TimerNow }) {
  const [since] = useState(() => performance.now());
  const [now, setNow] = useState(since);
  useEffect(() => {
    if (!timer.IsRunning) return undefined;
    const beat = setInterval(() => setNow(performance.now()), 1000);
    return () => clearInterval(beat);
  }, [timer.IsRunning]);
  return <bdi className="lz-num time-clock" dir="ltr" role="timer" aria-label={text('Counted')}>{clockOf(timer.Seconds + Math.floor((now - since) / 1000))}</bdi>;
}

const TimerDialogs = lazy(() => import('./TimerDialogs.tsx'));

/** The one timer of the person. `task` is the one of the page, when it can be started here. */
export function TimerBar({ task }: { task?: number | undefined }) {
  const { answer, problem, again } = useAnswer<TimerAnswer>('Timer', {});
  const [asking, setAsking] = useState<TimerQuestion | null>(null);
  const [isBusy, setBusy] = useState(false);
  const timer = answer?.Timer;
  const run = async (work: () => Promise<unknown>, said?: string) => {
    setBusy(true);
    try {
      await work();
      if (said) showToast(said);
    } catch (error) {
      failed(error);
    }
    setBusy(false);
    /* Also after a refusal: another window may have changed it. */
    timeChanged();
  };
  if (!answer) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : null;
  const isHere = Boolean(timer && task && timer.TaskId === task);
  return (
    <section className="time-timer" aria-label={text('Timer')} data-timer={timer ? (timer.IsRunning ? 'running' : 'paused') : 'none'}>
      {timer ? (
        <>
          <Clock key={`${timer.Seconds} ${timer.IsRunning}`} timer={timer} />
          <p>{timer.IsRunning ? null : <><strong>{text('Paused')}</strong> · </>}{isHere ? text('ThisTask') : timer.TaskId ? <a href={`?task=${timer.TaskId}`}><bdi>{timer.Title}</bdi></a> : text('HiddenTask')}</p>
          <div className="time-buttons">
            <Button disabled={isBusy} onClick={() => run(() => ask(`Tasks/Time/${timer.IsRunning ? 'Pause' : 'Resume'}`, {}))}>{text(timer.IsRunning ? 'Pause' : 'Resume')}</Button>
            <Button variant="main" icon="check" disabled={isBusy} onClick={() => setAsking('stop')}>{text('Stop')}</Button>
            <Button variant="quiet" disabled={isBusy} onClick={() => setAsking('discard')}>{text('Discard')}</Button>
          </div>
        </>
      ) : <p>{text('NoTimer')}</p>}
      {task && !isHere ? <Button icon="clock" disabled={isBusy} onClick={() => (timer ? setAsking('other') : run(() => startTimer(task), text('Started')))}>{text('Start')}</Button> : null}
      {asking && (timer || asking === 'other') ? <Suspense><TimerDialogs asking={asking} timer={timer} task={task} onClose={() => setAsking(null)} /></Suspense> : null}
    </section>
  );
}
