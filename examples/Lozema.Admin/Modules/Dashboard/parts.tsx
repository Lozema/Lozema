/** @jsxImportSource react */
import { Button, Callout, Skeleton } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useLayoutEffect, type ReactNode } from 'react';
import { say } from '../Shared/page.tsx';
import { usePart as useAsked, type Part } from '../Shared/usePart.ts';

const text = (key: string) => say(`Site.Dashboard.${key}`);

/* The first answers come at different times and have different heights. Shown one by one they would push each other down while somebody reads,
   so the parts appear together, once nothing that `begins` is left to arrive. */
export const first = { left: 0, arrived: () => {} };
const begins = () => { first.left++; };
const ends = () => { if (--first.left === 0) first.arrived(); };
export const withFirst = <T,>(file: Promise<T>) => { begins(); void file.then(ends, ends); return file; };

/** One part of the page. Its first answer is waited for. */
export function usePart<Answer extends ServiceResponse>(service: string | null, request: object): Part<Answer> {
  const part = useAsked<Answer>(service, request);
  const hasFirst = service === null || part.answer !== null || part.problem !== null;
  /* Ends with the answer, and also when the part leaves the page before that. */
  useLayoutEffect(() => { if (hasFirst) return; begins(); return ends; }, [hasFirst]);
  return part;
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
