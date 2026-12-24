/** @jsxImportSource react */
import { Button, Callout, Skeleton } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ask, say } from '../Shared/page.tsx';

const text = (key: string) => say(`Site.Dashboard.${key}`);

/* The first answers come at different times and have different heights. Shown one by one they would push each other down while somebody reads,
   so the parts appear together, once nothing that `begins` is left to arrive. */
export const first = { left: 0, arrived: () => {} };
const begins = () => { first.left++; };
const ends = () => { if (--first.left === 0) first.arrived(); };
export const withFirst = <T,>(file: Promise<T>) => { begins(); void file.then(ends, ends); return file; };

export interface Part<Answer> { answer: Answer | null; problem: string | null; retry: () => void }
/** One part of the page. It loads and fails alone. Without a service it asks for nothing. While it loads again, the last answer stays. */
export function usePart<Answer extends ServiceResponse>(service: string | null, request: object): Part<Answer> {
  const [state, setState] = useState<{ answer: Answer | null; problem: string | null }>({ answer: null, problem: null });
  const turn = useRef(0);
  const sent = JSON.stringify(request);
  const load = useCallback(async () => {
    if (service === null) return;
    const own = ++turn.current;
    const next = await ask<Answer>(service, JSON.parse(sent) as object).then(answer => ({ answer, problem: null }), (error: Error) => ({ answer: null, problem: error.message }));
    /* An answer to an earlier question does not replace a later one. */
    if (own === turn.current) setState(next);
  }, [service, sent]);
  useEffect(() => { void load(); }, [load]);
  const hasFirst = service === null || state.answer !== null || state.problem !== null;
  /* Ends with the answer, and also when the part leaves the page before that. */
  useLayoutEffect(() => { if (hasFirst) return; begins(); return ends; }, [hasFirst]);
  return { ...state, retry: () => void load() };
}

export function Shown<Answer>({ part, children }: { part: Part<Answer>; children: (answer: Answer) => ReactNode }) {
  if (part.problem) return <Callout tone="danger" title={text('Failed')} announce actions={<Button size="sm" onClick={part.retry}>{text('Again')}</Button>}>{part.problem}</Callout>;
  return part.answer ? children(part.answer) : <Skeleton />;
}

export function Card({ title, note, link, children }: { title: string; note?: string; link?: { href: string; text: string }; children: ReactNode }) {
  return (
    <section className="host-card" aria-label={title}>
      <div className="host-card-head"><h2>{title}{note ? <small> {note}</small> : null}</h2>{link ? <a href={link.href}>{link.text}</a> : null}</div>
      {children}
    </section>
  );
}
