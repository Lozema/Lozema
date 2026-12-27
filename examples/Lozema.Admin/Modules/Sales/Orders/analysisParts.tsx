/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Button, Callout, Skeleton } from '@lozema/react';
import type { ReactNode } from 'react';
import { pageData, reader, say } from '../../Shared/page.tsx';
import type { Part } from '../../Shared/usePart.ts';
import { conditionFields, orderFields } from './orderList.ts';
import { CURRENCY } from '../currency.ts';
import type { PageData } from './orders.ts';

export const page = pageData<PageData>();
export const text = (key: string) => say(`Site.OrderAnalysis.${key}`);
export const title = (field: string) => say(`Db.Sales.Order.${field}`);
export const count = (value: number) => formatNumber(value, reader);
export const money = (amount: number) => formatMoney(amount, CURRENCY, reader);
export const fields = orderFields(title, page);
export const conditions = conditionFields(title, page);

/* The same width as in the filters. A phone that is turned can become wide. */
export const wide = matchMedia('(min-width: 768px)');
export const hearWidth = (tell: () => void) => { wide.addEventListener('change', tell); return () => wide.removeEventListener('change', tell); };

/** `isEmpty` is only for a chart, whose place is kept from the start: parts that arrive one after the other move nothing. */
export function Shown<Answer>({ part, isEmpty, children }: { part: Part<Answer>; isEmpty?: (answer: Answer) => boolean; children: (answer: Answer) => ReactNode }) {
  if (part.problem) return <Callout tone="danger" title={text('Failed')} announce actions={<Button size="sm" onClick={part.retry}>{text('Again')}</Button>}>{part.problem}</Callout>;
  const place = isEmpty && !(part.answer && isEmpty(part.answer)) ? 'host-chart-place' : undefined;
  return part.answer ? <div className={place} aria-busy={part.isOld || undefined}>{children(part.answer)}</div> : <div className={place} aria-busy="true"><Skeleton /></div>;
}
export function Card({ name, note, link, children }: { name: string; note?: string | null | undefined; link?: ReactNode; children: ReactNode }) {
  return (
    <section className="host-card" aria-label={name}>
      <div className="host-card-head"><h2>{name}{note ? <small> {note}</small> : null}</h2>{link}</div>
      {children}
    </section>
  );
}
