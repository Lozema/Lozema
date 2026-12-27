import type { ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ask } from './page.tsx';

export interface Part<Answer> {
  answer: Answer | null;
  problem: string | null;
  /** The answer belongs to an earlier question, and the one to this question is on its way. */
  isOld: boolean;
  retry: () => void;
}

/** One part of a page. It loads and fails alone. Without a service it asks for nothing. While it loads again, the last answer stays. */
export function usePart<Answer extends ServiceResponse>(service: string | null, request: object): Part<Answer> {
  const [state, setState] = useState<{ answer: Answer | null; problem: string | null; sent: string }>({ answer: null, problem: null, sent: '' });
  const turn = useRef(0);
  const sent = JSON.stringify(request);
  const load = useCallback(async () => {
    if (service === null) return;
    const own = ++turn.current;
    const next = await ask<Answer>(service, JSON.parse(sent) as object, false).then(answer => ({ answer, problem: null, sent }), (error: Error) => ({ answer: null, problem: error.message, sent }));
    /* An answer to an earlier question does not replace a later one. */
    if (own === turn.current) setState(next);
  }, [service, sent]);
  useEffect(() => { void load(); }, [load]);
  return { answer: state.answer, problem: state.problem, isOld: state.sent !== sent, retry: () => void load() };
}
