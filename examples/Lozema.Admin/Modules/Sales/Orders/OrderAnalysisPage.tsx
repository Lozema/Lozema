/** @jsxImportSource react */
import { formatMoney, formatNumber, fromMoment } from '@lozema/core';
import { Badge, Button, Callout, EmptyState, Select, Skeleton } from '@lozema/react';
import { ChartChoice } from '@lozema/react/chart-choice';
import { BarChart, ColumnChart, KpiTile } from '@lozema/react/charts';
import { describeRule } from '@lozema/react/dynamic-dates';
import { useConditionFilters } from '@lozema/react/filter-set';
import { SimpleTable, type TableColumn } from '@lozema/react/simple-table';
import { conditionChart, VisualFilterBar, type VisualFilter } from '@lozema/react/visual-filters';
import { stringFormat, type ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, momentText, pageData, reader, say, zone } from '../../Shared/page.tsx';
import { ListQuery, withAsked } from '../../Shared/tools.tsx';
import { usePart, type Part } from '../../Shared/usePart.ts';
import { addressOf, listOf, namesOf, periodOf, readLook, unitOf, USUAL, without, type Look, type PartsResponse, type SumResponse, type TimesResponse } from './orderAnalysis.ts';
import { readMore, withMeaning } from './orderConditions.ts';
import { conditionFields, NO_FILTERS, orderFields, readFilters, toRequest, type Filters } from './orderList.ts';
import { CURRENCY, TONES, type Order, type PageData } from './orders.ts';

const OrderPeriod = lazy(() => import('./OrderPeriod.tsx'));
const SHOWN = 10;
const page = pageData<PageData>();
const text = (key: string) => say(`Site.OrderAnalysis.${key}`);
const title = (field: string) => say(`Db.Sales.Order.${field}`);
const count = (value: number) => formatNumber(value, reader);
const money = (amount: number) => formatMoney(amount, CURRENCY, reader);
const fields = orderFields(title, page);
const conditions = conditionFields(title, page);
const customer = conditions.find(field => field.name === 'CustomerName')!;
const payment = conditions.find(field => field.name === 'Payment')!;
const known = ['period', 'status', ...conditions.map(field => field.name)];

interface State { filters: Filters; look: Look }
const stateIn = async (address: string): Promise<State> => ({
  filters: { ...(await withAsked(readFilters(address, Object.keys(page.Statuses)), fields)), ...readMore(address, conditions, zone), groups: [] },
  look: readLook(address, known),
});
const initial = await stateIn(location.search);

/** The parts of a chart that is a filter. What it asks holds every filter but its own. */
const partsOf = (field: string, names: Readonly<Record<string, string>>): VisualFilter['load'] => async question => {
  const { Parts } = await ask<PartsResponse>('Sales/OrderAnalysis/Parts', { ...(JSON.parse(question) as object), Field: field }, true);
  return Parts.map(part => ({ id: part.Id, name: names[part.Id], value: part.Orders }));
};
const loadStatuses = partsOf('Status', page.Statuses);
const loadPayments = partsOf('Payment', page.Payments);

function Shown<Answer>({ part, children }: { part: Part<Answer>; children: (answer: Answer) => ReactNode }) {
  if (part.problem) return <Callout tone="danger" title={text('Failed')} announce actions={<Button size="sm" onClick={part.retry}>{text('Again')}</Button>}>{part.problem}</Callout>;
  return part.answer ? <div aria-busy={part.isOld || undefined}>{children(part.answer)}</div> : <div aria-busy="true"><Skeleton /></div>;
}
function Card({ name, note, link, children }: { name: string; note?: string | null | undefined; link?: ReactNode; children: ReactNode }) {
  return (
    <section className="host-card" aria-label={name}>
      <div className="host-card-head"><h2>{name}{note ? <small> {note}</small> : null}</h2>{link}</div>
      {children}
    </section>
  );
}

function Figures({ request, href }: { request: object; href: string }) {
  const sum = usePart<SumResponse>('Sales/Order/Sum', request);
  if (sum.problem) return <div data-size="4"><Shown part={sum}>{() => null}</Shown></div>;
  const tile = (label: string, value: string | undefined) => <div><KpiTile label={label} value={value ?? ''} loading={!sum.answer || sum.isOld} href={href} action={text('Open')} /></div>;
  const { Orders = 0, Total = 0, Average, Lines = 0 } = sum.answer ?? {};
  return <>{tile(text('Orders'), count(Orders))}{tile(text('Total'), money(Total))}{tile(text('Average'), Average === undefined ? '-' : money(Average))}{tile(text('Lines'), count(Lines))}</>;
}

function OverTime({ request, filters, onChange }: { request: object; filters: Filters; onChange: (part: Partial<Filters>) => void }) {
  const part = usePart<TimesResponse>('Sales/OrderAnalysis/Times', { ...request, TimeZone: zone });
  /* A single part cannot be divided any more. */
  const canChoose = !part.isOld && (part.answer?.Times.length ?? 0) > 1;
  return (
    <Card name={text('OverTime')} note={canChoose ? text('OverTimeHint') : null}>
      <Shown part={part}>{({ Times }) => (Times.length === 0 ? <p>{text('None')}</p> : (
        <ColumnChart time title={text('OverTime')} summary={stringFormat(text('Summary'), count(Times.reduce((sum, time) => sum + time.Orders, 0)))} axis={text(unitOf(Times))}
          categories={namesOf(Times, reader.language)} series={[{ id: 'orders', name: text('Orders'), values: Times.map(time => time.Orders) }]}
          onSelect={canChoose ? at => onChange(withMeaning(periodOf(Times[at]!, filters.period, fromMoment(new Date().toISOString(), zone).date), filters.where, conditions, zone)) : undefined} />
      ))}</Shown>
    </Card>
  );
}

function Customers({ filters, onChange }: { filters: Filters; onChange: (part: Partial<Filters>) => void }) {
  const part = usePart<PartsResponse>('Sales/OrderAnalysis/Parts', { ...(JSON.parse(without(filters, 'CustomerName', conditions, zone)) as object), Field: 'CustomerName' });
  const { chosen, onChosen } = conditionChart(customer, conditions, filters.where, where => onChange(withMeaning(filters.period, where, conditions, zone)), { measure: '', load: () => Promise.resolve([]) });
  const note = part.answer && part.answer.All > part.answer.Parts.length ? stringFormat(text('CustomersHint'), count(part.answer.Parts.length), count(part.answer.All)) : null;
  return (
    <Card name={text('Customers')} note={note}>
      <Shown part={part}>{({ Parts }) => (Parts.length === 0 ? <p>{text('None')}</p> : (
        <ChartChoice label={title('CustomerName')} chosen={chosen} onChosen={onChosen} single list={false}>
          <BarChart title={text('Customers')} summary="" axis={title('CustomerName')} categories={Parts.map(one => one.Id)} series={[{ id: 'orders', name: text('Orders'), values: Parts.map(one => one.Orders) }]} />
        </ChartChoice>
      ))}</Shown>
    </Card>
  );
}

const columns: TableColumn<Order>[] = [
  { id: 'OrderId', title: title('OrderId'), cell: order => <a href={`../orders/${order.OrderId}`}><bdi className="lz-num">{order.OrderId}</bdi></a> },
  { id: 'CustomerName', title: title('CustomerName'), cell: order => <bdi>{order.CustomerName}</bdi> },
  { id: 'OrderDate', title: title('OrderDate'), cell: order => <span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span> },
  { id: 'Status', title: title('Status'), cell: order => <Badge tone={TONES[order.Status]}>{page.Statuses[order.Status] ?? order.Status}</Badge> },
  { id: 'Payment', title: title('Payment'), cell: order => page.Payments[order.Payment] ?? order.Payment },
  { id: 'Total', title: title('Total'), number: true, cell: order => <bdi className="lz-num">{money(order.Total)}</bdi> },
];
function Latest({ request, href }: { request: object; href: string }) {
  const part = usePart<ListResponse<Order>>('Sales/Order/List', { ...request, Take: SHOWN, Sort: ['OrderDate DESC'] });
  const all = part.answer && !part.isOld ? part.answer.TotalCount ?? 0 : null;
  return (
    <Card name={all === null ? say('Site.Orders.Title') : stringFormat(text('List'), count(all))} link={<a href={href}>{text('Open')}</a>}>
      <Shown part={part}>{({ Entities = [] }) => (Entities.length === 0 ? <EmptyState kind="noResults" title={text('None')} /> : (
        <SimpleTable label={say('Site.Orders.Title')} rows={Entities} columns={columns} rowId={order => String(order.OrderId)} rowName={order => String(order.OrderId)} />
      ))}</Shown>
    </Card>
  );
}

function Analysis() {
  const [{ filters, look }, setState] = useState(initial);
  const show = (next: State) => {
    setState(next);
    /* Each choice is a step of its own, so Back goes out of a month again. */
    history.pushState(null, '', `${location.pathname}${addressOf(next.filters, next.look)}`);
  };
  const change = (part: Partial<Filters>) => show({ filters: { ...filters, ...part }, look });
  useEffect(() => {
    const goBack = () => { void stateIn(location.search).then(setState); };
    addEventListener('popstate', goBack);
    return () => removeEventListener('popstate', goBack);
  }, []);
  const { period, where, status } = filters;
  const changeWhere = (next: Filters['where']) => change(withMeaning(period, next, conditions, zone));
  const changePeriod = (next: Filters['period']) => change(withMeaning(next, where, conditions, zone));
  const said = period && describeRule(period, reader);
  const more = useConditionFilters(conditions, where, changeWhere);
  const request = toRequest(filters, zone);
  const href = listOf(filters);
  return (
    <>
      <h1 className="lz-in-content">{text('Title')}</h1>
      <VisualFilterBar look={look.look} onLook={next => show({ filters, look: { ...look, look: next } })} shown={look.shown} onShown={shown => show({ filters, look: { ...look, shown } })} usual={USUAL}
        onClear={() => change(NO_FILTERS)} search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={say('Site.Orders.SearchHint')} onChange={change} />}
        filters={[
          {
            id: 'period', label: title('OrderDate'), group: true, active: said, onRemove: () => changePeriod(null),
            control: <Suspense fallback={<Button className="lz-filter-button" disabled>{said}</Button>}><OrderPeriod value={period} onChange={(next, isComplete) => { if (isComplete) changePeriod(next); }} /></Suspense>,
          },
          {
            id: 'status', label: title('Status'), active: status && page.Statuses[status]!, onRemove: () => change({ status: null }),
            control: <Select value={status} placeholder={say('Site.Orders.All')} onChange={next => change({ status: next })} items={Object.entries(page.Statuses).map(([value, name]) => ({ value, text: name }))} />,
          },
          ...more,
        ]}
        charts={[
          { id: 'status', measure: text('Orders'), single: true, chosen: status ? [status] : [], onChosen: ([next]) => change({ status: next ?? null }), ask: without(filters, 'status', conditions, zone), load: loadStatuses },
          { ...conditionChart(payment, conditions, where, changeWhere, { measure: text('Orders'), load: loadPayments }), ask: without(filters, 'Payment', conditions, zone) },
        ]} />
      <div className="host-board">
        <Figures request={request} href={href} />
        <div data-size="2"><OverTime request={request} filters={filters} onChange={change} /></div>
        <div data-size="2"><Customers filters={filters} onChange={change} /></div>
        <div data-size="4"><Latest request={request} href={href} /></div>
      </div>
    </>
  );
}

createRoot(document.getElementById('analysis')!).render(inPage(<Analysis />));
