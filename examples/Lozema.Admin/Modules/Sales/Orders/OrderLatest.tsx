/** @jsxImportSource react */
import { Badge, EmptyState, Skeleton } from '@lozema/react';
import { stringFormat, type ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useSyncExternalStore } from 'react';
import { momentText, say } from '../../Shared/page.tsx';
import { usePart } from '../../Shared/usePart.ts';
import { Card, count, hearWidth, money, page, Shown, text, wide } from './analysisParts.tsx';
import type { Order } from './orders.ts';

const OrderTable = lazy(() => import('./OrderTable.tsx'));
const SHOWN = 10;

/** On a phone. */
function Rows({ orders }: { orders: readonly Order[] }) {
  return (
    <ul className="host-rows">{orders.map(order => (
      <li key={order.OrderId}>
        <span><a href={`../orders/${order.OrderId}`}><bdi className="lz-num">{order.OrderId}</bdi> · <bdi>{order.CustomerName}</bdi></a><small><span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span></small></span>
        <Badge tone={page.Tones.Statuses[order.Status]}>{page.Statuses[order.Status] ?? order.Status}</Badge>
        <span className="lz-num">{money(order.Total)}</span>
      </li>
    ))}</ul>
  );
}
/** The newest orders that the filters leave. */
export default function OrderLatest({ request, href }: { request: object; href: string }) {
  const isWide = useSyncExternalStore(hearWidth, () => wide.matches);
  const part = usePart<ListResponse<Order>>('Sales/Order/List', { ...request, Take: SHOWN, Sort: ['OrderDate DESC'] });
  const all = part.answer && !part.isOld ? part.answer.TotalCount ?? 0 : null;
  return (
    <Card name={all === null ? say('Site.Orders.Title') : stringFormat(text('List'), count(all))} link={<a href={href}>{text('Open')}</a>}>
      <Shown part={part}>{({ Entities = [] }) => (Entities.length === 0 ? <EmptyState kind="noResults" title={text('None')} /> : isWide ? <Suspense fallback={<Skeleton />}><OrderTable orders={Entities} list={page.List!} /></Suspense> : <Rows orders={Entities} />)}</Shown>
    </Card>
  );
}
