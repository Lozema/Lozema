/** @jsxImportSource react */
import { Callout, SidePanel, Skeleton } from '@lozema/react';
import { resolveUrl, stringFormat, type ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import type { MoneyAsking } from '../Orders/MoneyDialog.tsx';
import { Facts, moneyText, RefundItem } from '../Orders/MoneyFacts.tsx';
import type { OrderState } from '../Orders/orders.ts';
import { readOrder, takeStep } from '../Orders/steps.ts';
import type { PageData, RefundLine } from './refunds.ts';

/* The server writes it only for those who may see tasks. */
const taskData = document.getElementById('task-data');
const RecordTasks = lazy(async () => {
  const [part] = await Promise.all([import('../../Tasks/Records/RecordTasks.tsx'), import(taskData!.dataset['texts']!)]);
  return part;
});
const MoneyDialog = lazy(() => import('../Orders/MoneyDialog.tsx'));
const text = (key: string) => say(`Site.Refunds.${key}`);

/** One refund, with the sums of its order that a decision needs. */
export default function RefundPanel({ id, page, onChange, onClose }: { id: number; page: PageData; onChange: () => void; onClose: () => void }) {
  const [state, setState] = useState<OrderState | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState<MoneyAsking | null>(null);
  useEffect(() => {
    let isHere = true;
    (async () => {
      const [line] = (await ask<ListResponse<RefundLine>>('Sales/Refund/List', { EqualityFilter: { RefundId: id }, Take: 1 })).Entities ?? [];
      if (!line) throw new Error(text('NotFound'));
      return readOrder(line.OrderId);
    })().then(now => { if (isHere) setState(now); }, (error: Error) => { if (isHere) setProblem(error.message); });
    return () => { isHere = false; };
  }, [id]);
  const refund = state?.Money.Refunds.find(one => one.RefundId === id);
  const { Order: order, Money: money } = state ?? {};
  return (
    <SidePanel open title={text('List')} onClose={onClose}>
      {problem ? <Callout tone="danger" title={problem} announce /> : null}
      {order && money && refund ? (
        <ul className="host-parcels">
          <li><RefundItem refund={refund} page={page} onAsk={setAsking} /></li>
          <li>
            <h3><bdi>{order.CustomerName}</bdi></h3>
            <Facts items={[
              [text('Original'), moneyText(money.Original)],
              [text('Adjusted'), moneyText(money.Adjusted)],
              [text('Paid'), moneyText(money.Paid)],
              money.Refunded > 0 && [text('Refunded'), moneyText(money.Refunded)],
              [text('Outstanding'), moneyText(money.Outstanding)],
            ]} />
            <p><a className="lz-link" href={resolveUrl(`~/orders/${order.OrderId}`)}>{stringFormat(text('OpenOrder'), order.OrderId)}</a></p>
          </li>
        </ul>
      ) : problem ? null : <Skeleton shape="record" />}
      {taskData && refund ? <Suspense fallback={<Skeleton />}><RecordTasks type="Sales.Refund" id={String(id)} level="h3" /></Suspense> : null}
      <Suspense>
        {asking && order ? (
          <MoneyDialog asking={asking} methods={page.Payments} longest={page.Longest} usual={order.Payment} onClose={() => setAsking(null)}
            onSend={async (step, answer) => { setState(await takeStep(step, order, answer, 'money')); setAsking(null); onChange(); }} />
        ) : null}
      </Suspense>
    </SidePanel>
  );
}
