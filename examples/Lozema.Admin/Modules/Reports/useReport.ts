import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, zone } from '../Shared/page.tsx';
import { daysOf, type Asked, type OrderRow, type ProductRow, type TableId } from './reports.ts';

type Answer = { report: 'Orders'; rows: OrderRow[] } | { report: 'Products'; rows: ProductRow[] };
interface State { answer: Answer | null; problem: string | null; isRunning: boolean }

/** Asks the server again when the report, its days or the cancelled orders change. Another arrangement of the table needs no answer. */
export function useReport({ report, period, days, cancelled }: Asked, today: string, turn: number): State {
  const { from, to } = daysOf(period, days, today);
  /* The explorer asks by itself. */
  const wanted = from && to && report !== 'Explore' ? JSON.stringify([report, { From: from, To: to, TimeZone: zone, WithCancelled: cancelled }, turn]) : null;
  const [state, setState] = useState<{ of: string | null; answer: Answer | null; problem: string | null }>({ of: null, answer: null, problem: null });
  useEffect(() => {
    if (!wanted) return undefined;
    let isLast = true;
    const [service, request] = JSON.parse(wanted) as [TableId, object];
    ask<ServiceResponse & { Rows: unknown[] }>(`Reports/${service}`, request).then(
      ({ Rows }) => { if (isLast) setState({ of: wanted, answer: { report: service, rows: Rows } as Answer, problem: null }); },
      (error: Error) => { if (isLast) setState({ of: wanted, answer: null, problem: error.message }); });
    return () => { isLast = false; };
  }, [wanted]);
  if (!wanted) return { answer: null, problem: null, isRunning: false };
  /* Until the new answer is there, the last one stays. */
  return state.of === wanted ? { ...state, isRunning: false } : { answer: state.answer, problem: null, isRunning: true };
}
