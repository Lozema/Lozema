/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge, Button, SegmentedControl, Skeleton } from '@lozema/react';
import { KpiTile, Meter, RankedList } from '@lozema/react/charts';
import { stringFormat, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Entry } from '../Audit/entries.ts';
import type { Order } from '../Sales/Orders/orders.ts';
import { CURRENCY, ICONS, nameIn, type Product } from '../Sales/Products/products.ts';
import { PageActions } from '../Shared/PageActions.tsx';
import { inPage, momentText, pageData, reader, say, zone } from '../Shared/page.tsx';
import type { Part } from '../Shared/usePart.ts';
import { TASK_PARTS, taskQuestion, type TaskPartKey } from '../Tasks/Reports/dashboardParts.ts';
import { standardOf, type PartKey } from './board.ts';
import { growth, ordersOf, PERIODS, readPeriod, type CategorySales, type PageData, type Period, type ProgressResponse, type SalesResponse } from './dashboard.ts';
import { Card, first, Shown, usePart, withFirst } from './parts.tsx';

/* Not waited for: its place is kept. */
const SalesChart = lazy(() => import('./SalesChart.tsx'));
const BoardEditor = lazy(() => import('./BoardEditor.tsx'));
const StatusRing = lazy(() => withFirst(import('./StatusRing.tsx')));
const OrderSteps = lazy(() => withFirst(import('./OrderSteps.tsx')));
const EnoughStock = lazy(() => withFirst(import('./EnoughStock.tsx')));
const LatestChanges = lazy(() => withFirst(import('./LatestChanges.tsx')));
/** The styles of the tasks, for those who have such a part. Without them it still can be read, so a failure stops nothing. */
const taskStyles = () => new Promise<void>(resolve => {
  const link = document.querySelector<HTMLLinkElement>('#task-styles')!;
  link.addEventListener('load', () => resolve(), { once: true });
  link.addEventListener('error', () => resolve(), { once: true });
  link.disabled = false;
});
const TaskPart = lazy(() => withFirst(Promise.all([import('../Tasks/Reports/TaskPart.tsx'), taskStyles()]).then(([file]) => file)));
const page = pageData<PageData>();
const text = (key: string) => say(`Site.Dashboard.${key}`);
const money = (amount: number) => formatMoney(amount, CURRENCY, reader);
const count = (value: number) => formatNumber(value, reader);
const FIGURE_TEXT = { sales: 'Sales', orders: 'Orders', average: 'Average' } as const;
const SHOWN = 5;
const LAST_PERIOD = 'lozema-dashboard-period';
const PERIOD_TEXT: Record<Period, string> = { 7: text('Week'), 30: stringFormat(text('Days'), 30), 90: stringFormat(text('Days'), 90), 365: text('Year') };

type Sales = Part<SalesResponse>;
interface PartProps { period: Period; choose: (next: Period) => void; sales: Sales }

const FIGURES = {
  sales: { value: 'Total', show: money }, orders: { value: 'Orders', show: count }, average: { value: 'Average', show: money },
} as const;
function Figure({ of, sales }: { of: keyof typeof FIGURES; sales: Sales }) {
  const { value, show } = FIGURES[of];
  return (
    <Shown part={sales}>{({ Current, Previous, Points }) => {
      const change = growth(Current[value], Previous[value]);
      return (
        <KpiTile label={text(FIGURE_TEXT[of])} value={show(Current[value])} change={change ?? undefined} note={stringFormat(text('Before'), show(Previous[value]))}
          trend={of === 'average' ? undefined : Points.map(point => (of === 'sales' ? point.Total : point.Orders))} href={ordersOf(Points)} action={text('AllOrders')} />
      );
    }}</Shown>
  );
}

function OverTime({ period, choose, sales }: PartProps) {
  return (
    <Card title={text('SalesOverTime')}>
      <Shown part={sales}>{answer => (answer.Current.Orders > 0 ? <Suspense fallback={<div className="host-chart-place"><Skeleton /></div>}><SalesChart sales={answer} period={period} /></Suspense> : (
        <>
          <p>{text('NoSales')}</p>
          {period === '365' ? null : <p><Button size="sm" onClick={() => choose('365')}>{text('Longer')}</Button></p>}
        </>
      ))}</Shown>
    </Card>
  );
}

function LatestOrders() {
  const latest = usePart<ListResponse<Order>>('Sales/Order/List', { Take: SHOWN, Sort: ['OrderDate DESC'] });
  return (
    <Card title={text('LatestOrders')} link={{ href: 'orders', text: text('AllOrders') }}>
      <Shown part={latest}>{({ Entities = [] }) => Entities.length === 0 ? <p>{text('NoOrders')}</p> : (
        <ul className="host-rows">{Entities.map(order => (
          <li key={order.OrderId}>
            <span><a href={`orders/${order.OrderId}`}><bdi className="lz-num">{order.OrderId}</bdi> · <bdi>{order.CustomerName}</bdi></a><small><span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span></small></span>
            <Badge tone={page.Tones.OrderStatuses[order.Status]}>{page.OrderStatuses[order.Status] ?? order.Status}</Badge>
            <span className="lz-num">{money(order.Total)}</span>
          </li>
        ))}</ul>
      )}</Shown>
    </Card>
  );
}

function ByStatus() {
  const part = usePart<ServiceResponse & { Counts: { Status: string; Orders: number }[] }>('Sales/Order/CountByStatus', {});
  return (
    <Card title={text('ByStatus')} link={{ href: 'orders', text: text('AllOrders') }}>
      <Shown part={part}>{({ Counts }) => <Suspense fallback={<Skeleton />}><StatusRing counts={Counts} names={page.OrderStatuses} /></Suspense>}</Shown>
    </Card>
  );
}

function Progress({ days }: { days: number }) {
  const part = usePart<ProgressResponse>('Dashboard/Progress', { Days: days, TimeZone: zone });
  return (
    <Card title={text('Progress')} link={{ href: 'orders', text: text('AllOrders') }}>
      <Shown part={part}>{progress => progress.Placed === 0 ? <p>{text('NoSales')}</p> : <Suspense fallback={<Skeleton />}><OrderSteps progress={progress} names={page.OrderStatuses} /></Suspense>}</Shown>
    </Card>
  );
}

function Enough() {
  const part = usePart<ServiceResponse & { Active: number; Products: number }>('Dashboard/Restock', {});
  return (
    <Card title={text('Enough')} link={{ href: 'products', text: text('AllProducts') }}>
      <Shown part={part}>{({ Active, Products }) => Active === 0 ? <p>{text('NoProducts')}</p> : <Suspense fallback={<Skeleton />}><EnoughStock enough={Active - Products} active={Active} /></Suspense>}</Shown>
    </Card>
  );
}

function Activity() {
  const part = usePart<ListResponse<Entry>>('Audit/AuditEntry/List', { Take: SHOWN, Sort: ['Time DESC'] });
  return (
    <Card title={text('Activity')} link={{ href: 'audit', text: text('AllActivity') }}>
      <Shown part={part}>{({ Entities = [] }) => <Suspense fallback={<Skeleton />}><LatestChanges entries={Entities} names={page} /></Suspense>}</Shown>
    </Card>
  );
}

function TopCategories({ days }: { days: number }) {
  const part = usePart<ServiceResponse & { Categories: CategorySales[] }>('Dashboard/TopCategories', { Days: days, TimeZone: zone });
  return (
    <Card title={text('TopCategories')} note={text('BeforeTax')}>
      <Shown part={part}>{({ Categories }) => Categories.length === 0 ? <p>{text('NoSales')}</p> : (
        <RankedList label={text('TopCategories')} items={Categories.map(one => ({ id: String(one.CategoryId), label: nameIn(reader.language, one), value: one.Total }))} format={money} />
      )}</Shown>
    </Card>
  );
}

function Restock() {
  const part = usePart<ListResponse<Product>>('Sales/Product/List', { Take: SHOWN, Sort: ['Available'], EqualityFilter: { Status: 'active' }, Criteria: [['StockState'], 'in', [['low', 'out']]] });
  return (
    <Card title={text('Restock')} note={text('OfLimit')} link={{ href: 'products', text: text('AllProducts') }}>
      <Shown part={part}>{({ Entities = [], TotalCount = 0 }) => TotalCount === 0 ? <p>{text('EnoughStock')}</p> : (
        <>
          <p className="host-figure"><strong className="lz-num">{count(TotalCount)}</strong></p>
          <ul className="host-rows">{Entities.map(product => (
            <li key={product.ProductId}>
              {/* Without a limit there is nothing to measure against. */}
              <span>{product.LowStockLimit ? <Meter label={nameIn(reader.language, product)} value={product.Available} max={product.LowStockLimit} /> : <bdi>{nameIn(reader.language, product)}</bdi>}<small><span className="lz-num lz-ltr">{product.Code}</span></small></span>
              <Badge tone={page.Tones.StockStates[product.StockState]} icon={ICONS[product.StockState]}>{page.StockStates[product.StockState]}</Badge>
            </li>
          ))}</ul>
        </>
      )}</Shown>
    </Card>
  );
}

const taskText = (key: string) => say(`Site.TaskDashboard.${key}`);
const isTaskPart = (key: PartKey): key is TaskPartKey => Object.hasOwn(TASK_PARTS, key);
/** A part of the tasks. All of them share one file, see Modules/Tasks/Reports. */
function OfTasks({ of, days }: { of: TaskPartKey; days: number }) {
  const { name, link } = TASK_PARTS[of];
  const question = taskQuestion(of, days, zone);
  const part = usePart<ServiceResponse>(question.service, question.request);
  return (
    <Card title={taskText(name)} {...(link ? { link: { href: link.href, text: taskText(link.text) } } : {})}>
      <Shown part={part}>{answer => <Suspense fallback={<Skeleton />}><TaskPart of={of} answer={answer} question={question.request} /></Suspense>}</Shown>
    </Card>
  );
}

const PART_NAME: Record<Exclude<PartKey, TaskPartKey>, string> = {
  sales: text('Sales'), orders: text('Orders'), average: text('Average'), chart: text('SalesOverTime'), latest: text('LatestOrders'),
  status: text('ByStatus'), progress: text('Progress'), categories: text('TopCategories'), restock: text('Restock'), enough: text('Enough'), activity: text('Activity'),
};
const partName = (key: PartKey) => (isTaskPart(key) ? taskText(TASK_PARTS[key].name) : PART_NAME[key]);
/** The parts that the chosen period changes, and that the sales service answers for. */
const FROM_SALES: readonly PartKey[] = ['sales', 'orders', 'average', 'chart'];
const WITH_PERIOD: readonly PartKey[] = ['categories', 'progress', 'tasksTrend', 'tasksTime'];

function OnePart({ of, ...props }: PartProps & { of: PartKey }) {
  if (isTaskPart(of)) return <OfTasks of={of} days={Number(props.period)} />;
  switch (of) {
    case 'sales': case 'orders': case 'average': return <Figure of={of} sales={props.sales} />;
    case 'chart': return <OverTime {...props} />;
    case 'latest': return <LatestOrders />;
    case 'status': return <ByStatus />;
    case 'progress': return <Progress days={Number(props.period)} />;
    case 'categories': return <TopCategories days={Number(props.period)} />;
    case 'restock': return <Restock />;
    case 'enough': return <Enough />;
    case 'activity': return <Activity />;
  }
}

function Dashboard() {
  const [period, setPeriod] = useState(() => readPeriod(location.search, localStorage.getItem(LAST_PERIOD)));
  const [board, setBoard] = useState(page.Board ?? standardOf(page.Allowed));
  const [isArranging, setArranging] = useState(false);
  const arrange = useRef<HTMLButtonElement>(null);
  const [hasArrived, setArrived] = useState(board.length === 0);
  useLayoutEffect(() => { first.arrived = () => setArrived(true); }, []);
  const choose = (next: Period) => { setPeriod(next); localStorage.setItem(LAST_PERIOD, next); history.replaceState(null, '', `${location.pathname}?days=${next}`); };
  const hasSales = isArranging ? page.Allowed.includes('sales') : board.some(part => FROM_SALES.includes(part.Key));
  const sales = usePart<SalesResponse>(hasSales ? 'Dashboard/Sales' : null, { Days: Number(period), TimeZone: zone });
  const show = (key: PartKey) => <OnePart of={key} period={period} choose={choose} sales={sales} />;
  const close = () => { setArranging(false); setTimeout(() => arrange.current?.focus()); };
  return (
    <>
      <header className="host-record-head lz-in-content">
        <h1>{text('Title')}</h1>
        <PageActions><div className="host-filter-ends">
          {hasSales || board.some(part => WITH_PERIOD.includes(part.Key)) ? <SegmentedControl<Period> label={text('Period')} value={period} onChange={choose} items={PERIODS.map(value => ({ value, text: PERIOD_TEXT[value] }))} /> : null}
          {isArranging ? null : <Button ref={arrange} icon="columns" onClick={() => setArranging(true)}>{text('Arrange')}</Button>}
        </div></PageActions>
      </header>
      {hasArrived || isArranging ? null : <div className="host-arriving"><Skeleton shape="card" count={3} /></div>}
      {isArranging ? (
        <Suspense fallback={<Skeleton />}><BoardEditor board={board} onChange={setBoard} allowed={page.Allowed} nameOf={partName} show={show} onClose={close} /></Suspense>
      ) : board.length ? (
        <div className="host-board" hidden={!hasArrived}>{board.map(({ Key, Size }) => <div key={Key} data-part={Key} data-size={Size}>{show(Key)}</div>)}</div>
      ) : <p>{text('EmptyBoard')}</p>}
      {hasSales && hasArrived ? <p className="host-field">{text('NotCounted')}</p> : null}
    </>
  );
}

createRoot(document.getElementById('dashboard')!).render(inPage(<Dashboard />));
