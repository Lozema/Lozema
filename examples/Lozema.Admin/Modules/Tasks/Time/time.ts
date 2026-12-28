import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask, say, zone } from '../../Shared/page.tsx';
import type { TimerNow } from './hours.ts';

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskTime.${key}`), ...values);

export interface TimerAnswer extends ServiceResponse { Timer?: TimerNow; TimeEntryId?: number }

/** After a change of the timer or of hours, so that every part of the page that shows them asks again. */
const CHANGED = 'tasks:time';
export const timeChanged = (): void => { document.dispatchEvent(new CustomEvent(CHANGED)); };

/** Asks the server, again after each change of hours, and again when the window comes back: the timer may have been stopped elsewhere. */
export function useAnswer<Answer extends ServiceResponse>(service: string, request: object): { answer?: Answer | undefined; problem?: string | undefined; isOld: boolean; again: () => void } {
  const asked = JSON.stringify(request);
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState<{ asked?: string; answer?: Answer | undefined; problem?: string }>({});
  const again = useCallback(() => setTurn(now => now + 1), []);
  useEffect(() => {
    let isWanted = true;
    ask<Answer>(`Tasks/Time/${service}`, JSON.parse(asked) as object).then(
      answer => { if (isWanted) setState({ asked, answer }); },
      (error: Error) => { if (isWanted) setState(now => ({ ...now, asked, problem: error.message || text('NotLoaded') })); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks the same again
  }, [service, asked, turn]);
  useEffect(() => {
    const onSight = () => { if (document.visibilityState === 'visible') again(); };
    document.addEventListener(CHANGED, again);
    document.addEventListener('visibilitychange', onSight);
    return () => { document.removeEventListener(CHANGED, again); document.removeEventListener('visibilitychange', onSight); };
  }, [again]);
  return { answer: state.answer, problem: state.problem, isOld: state.asked !== asked, again };
}

export const startTimer = (TaskId: number, StopOther = false): Promise<TimerAnswer> => ask('Tasks/Time/Start', { TaskId, StopOther, TimeZone: zone });
