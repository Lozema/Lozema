/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge, Button, Callout, SegmentedControl, Skeleton } from '@lozema/react';
import { KpiTile } from '@lozema/react/charts';
import { stringFormat, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { TONES, type Order } from '../Sales/Orders/orders.ts';
import { CURRENCY, nameIn, STOCK_LOOK, type Product } from '../Sales/Products/products.ts';
import { ask, inPage, momentText, pageData, reader, say, zone } from '../Shared/page.tsx';
import { growth, ordersOf, PERIODS, readPeriod, type CategorySales, type PageData, type Period, type SalesResponse } from './dashboard.ts';

const SalesChart = lazy(() => import('./SalesChart.tsx'));
const page = pageData<PageData>();
const text = (key: string) => say(`Site.Dashboard.${key}`);
const money = (amount: number) => formatMoney(amount, CURRENCY, reader);
const count = (value: number) => formatNumber(value, reader);
const SHOWN = 5;
const LAST_PERIOD = 'lozema-dashboard-period';
const PERIOD_TEXT: Record<Period, string> = { 7: text('Week'), 30: stringFormat(text('Days'), 30), 90: stringFormat(text('Days'), 90), 365: text('Year') };

/** Told once by each part, when its first answer is there or has failed. */
const Arrived = createContext<() => void>(() => {});

interface Part<Answer> { answer: Answer | null; problem: string | null; retry: () => void }
/** One part of the page. It loads and fails alone. While it loads again, the last answer stays. */
function usePart<Answer extends ServiceResponse>(service: string, request: object): Part<Answer> {
  const [state, setState] = useState<{ answer: Answer | null; problem: string | null }>({ answer: null, problem: null });
  const turn = useRef(0);
  const arrived = useContext(Arrived);
  const isFirst = useRef(true);
  const sent = JSON.stringify(request);
  const load = useCallback(async () => {
    const own = ++turn.current;
    const next = await ask<Answer>(service, JSON.parse(sent) as object).then(answer => ({ answer, problem: null }), (error: Error) => ({ answer: null, problem: error.message }));
    /* An answer to an earlier question does not replace a later one. */
    if (own !== turn.current) return;
    setState(next);
    if (isFirst.current) arrived();
    isFirst.current = false;
  }, [service, sent, arrived]);
  useEffect(() => { void load(); }, [load]);
  return { ...state, retry: () => void load() };
}

function Shown<Answer>({ part, children }: { part: Part<Answer>; children: (answer: Answer) => ReactNode }) {
  if (part.problem) return <Callout tone="danger" title={text('Failed')} announce actions={<Button size="sm" onClick={part.retry}>{text('Again')}</Button>}>{part.problem}</Callout>;
  return part.answer ? children(part.answer) : <Skeleton />;
}

function Card({ title, note, link, children }: { title: string; note?: string; link?: { href: string; text: string }; children: ReactNode }) {
  return (
    <section className="host-card" aria-label={title}>
      <div className="host-card-head"><h2>{title}{note ? <small> {note}</small> : null}</h2>{link ? <a href={link.href}>{link.text}</a> : null}</div>
      {children}
    </section>
  );
}

/** The list behind a figure opens with the same days. */
function Figure({ name, now, before, show, orders }: { name: string; now: number; before: number; show: (value: number) => string; orders: string }) {
  return <KpiTile label={name} value={show(now)} change={growth(now, before) ?? undefined} note={stringFormat(text('Before'), show(before))} href={orders} action={text('AllOrders')} />;
}

function OrderParts({ period, choose }: { period: Period; choose: (next: Period) => void }) {
  const days = Number(period);
  const sales = usePart<SalesResponse>('Dashboard/Sales', { Days: days, TimeZone: zone });
  const latest = usePart<ListResponse<Order>>('Sales/Order/List', { Take: SHOWN, Sort: ['OrderDate DESC'] });
  return (
    <>
      <Shown part={sales}>{({ Current, Previous, Points }) => (
        <div className="host-fields">
          <div className="lz-kpis">
            <Figure name={text('Sales')} now={Current.Total} before={Previous.Total} show={money} orders={ordersOf(Points)} />
            <Figure name={text('Orders')} now={Current.Orders} before={Previous.Orders} show={count} orders={ordersOf(Points)} />
            <Figure name={text('Average')} now={Current.Average} before={Previous.Average} show={money} orders={ordersOf(Points)} />
          </div>
          <p className="host-field">{text('NotCounted')}</p>
        </div>
      )}</Shown>
      {sales.problem ? null : (
        <Card title={text('SalesOverTime')}>
          <Shown part={sales}>{answer => (answer.Current.Orders > 0 ? <Suspense fallback={<div className="host-chart-place"><Skeleton /></div>}><SalesChart sales={answer} period={period} /></Suspense> : (
            <>
              <p>{text('NoSales')}</p>
              {period === '365' ? null : <p><Button size="sm" onClick={() => choose('365')}>{text('Longer')}</Button></p>}
            </>
          ))}</Shown>
        </Card>
      )}
      <Card title={text('LatestOrders')} link={{ href: 'orders', text: text('AllOrders') }}>
        <Shown part={latest}>{({ Entities = [] }) => Entities.length === 0 ? <p>{text('NoOrders')}</p> : (
          <ul className="host-rows">{Entities.map(order => (
            <li key={order.OrderId}>
              <span><a href={`orders/${order.OrderId}`}><bdi className="lz-num">{order.OrderId}</bdi> · <bdi>{order.CustomerName}</bdi></a><small><span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span></small></span>
              <Badge tone={TONES[order.Status]}>{page.OrderStatuses[order.Status] ?? order.Status}</Badge>
              <span className="lz-num">{money(order.Total)}</span>
            </li>
          ))}</ul>
        )}</Shown>
      </Card>
    </>
  );
}

function TopCategories({ days }: { days: number }) {
  const part = usePart<ServiceResponse & { Categories: CategorySales[] }>('Dashboard/TopCategories', { Days: days, TimeZone: zone });
  return (
    <Card title={text('TopCategories')} note={text('BeforeTax')}>
      <Shown part={part}>{({ Categories }) => Categories.length === 0 ? <p>{text('NoSales')}</p> : (
        <ul className="host-rows">{Categories.map(one => (
          <li key={one.CategoryId}>
            <bdi>{nameIn(reader.language, one)}</bdi><span className="lz-num">{money(one.Total)}</span>
            <div className="lz-bar" style={{ '--lz-value': `${(one.Total / Categories[0]!.Total) * 100}%` }} aria-hidden="true" />
          </li>
        ))}</ul>
      )}</Shown>
    </Card>
  );
}

function Restock() {
  const part = usePart<ListResponse<Product>>('Sales/Product/List', { Take: SHOWN, Sort: ['Stock'], EqualityFilter: { Status: 'active' }, Criteria: [['StockState'], 'in', [['low', 'out']]] });
  return (
    <Card title={text('Restock')} link={{ href: 'products', text: text('AllProducts') }}>
      <Shown part={part}>{({ Entities = [], TotalCount = 0 }) => TotalCount === 0 ? <p>{text('EnoughStock')}</p> : (
        <>
          <p className="host-figure"><strong className="lz-num">{count(TotalCount)}</strong></p>
          <ul className="host-rows">{Entities.map(product => (
            <li key={product.ProductId}>
              <span><bdi>{nameIn(reader.language, product)}</bdi><small><span className="lz-num lz-ltr">{product.Code}</span></small></span>
              <Badge {...STOCK_LOOK[product.StockState]}>{page.StockStates[product.StockState]}</Badge>
              <span className="lz-num">{count(product.Stock)}</span>
            </li>
          ))}</ul>
        </>
      )}</Shown>
    </Card>
  );
}

function Dashboard() {
  const [period, setPeriod] = useState(() => readPeriod(location.search, localStorage.getItem(LAST_PERIOD)));
  const choose = (next: Period) => { setPeriod(next); localStorage.setItem(LAST_PERIOD, next); history.replaceState(null, '', `${location.pathname}?days=${next}`); };
  /* The first answers come at different times and have different heights. Shown one by one they would push each other down while somebody reads. */
  const [missing, setMissing] = useState((page.MaySeeOrders ? 2 : 0) + (page.MaySeeProducts ? 1 : 0) + (page.MaySeeOrders && page.MaySeeProducts ? 1 : 0));
  const arrived = useCallback(() => setMissing(before => before - 1), []);
  return (
    <Arrived value={arrived}>
      <header className="host-record-head">
        <h1>{text('Title')}</h1>
        {page.MaySeeOrders ? <SegmentedControl<Period> label={text('Period')} value={period} onChange={choose} items={PERIODS.map(value => ({ value, text: PERIOD_TEXT[value] }))} /> : null}
      </header>
      {missing > 0 ? <div className="host-arriving"><Skeleton shape="card" count={3} /></div> : null}
      <div className="host-parts" hidden={missing > 0}>
        {page.MaySeeOrders ? <OrderParts period={period} choose={choose} /> : null}
        {page.MaySeeProducts ? <div className="host-two">{page.MaySeeOrders ? <TopCategories days={Number(period)} /> : null}<Restock /></div> : null}
      </div>
    </Arrived>
  );
}

createRoot(document.getElementById('dashboard')!).render(inPage(<Dashboard />));
