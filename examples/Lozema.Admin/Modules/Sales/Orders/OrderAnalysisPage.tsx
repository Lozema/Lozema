/** @jsxImportSource react */
import { Skeleton } from '@lozema/react';
import { KpiTile } from '@lozema/react/charts';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { inPage, zone } from '../../Shared/page.tsx';
import { styleOf } from '../../Shared/styleOf.ts';
import { usePart } from '../../Shared/usePart.ts';
import { conditions, count, fields, money, page, Shown, text, wide } from './analysisParts.tsx';
import { addressOf, listOf, readLook, type Look, type SumResponse } from './orderAnalysis.ts';
import { readMore } from './orderConditions.ts';
import { readFilters, toRequest, type Filters } from './orderList.ts';

/* The figures need little, so they do not wait for the filters, the charts and the list. */
const [filtersPart, chartsPart, latestPart] = [import('./OrderFilters.tsx'), import('./OrderCharts.tsx'), import('./OrderLatest.tsx')];
const OrderFilters = lazy(() => filtersPart);
const OrderCharts = lazy(() => chartsPart);
const OrderLatest = lazy(() => latestPart);
const known = ['period', 'status', ...conditions.map(field => field.name)];

interface State { filters: Filters; look: Look }
/* As `withAsked` of the lists does it. Its file would bring the tools of a list along, which come with the filters here. */
const stateIn = async (address: string): Promise<State> => {
  const filters = readFilters(address, Object.keys(page.Statuses));
  const meant = filters.q ? (await import('../../Shared/ListTools.tsx')).readTyped(filters.q, fields) : null;
  return { filters: { ...filters, ...meant, ...readMore(address, conditions, zone), groups: [] }, look: readLook(address, known) };
};
const dress = () => (wide.matches ? Promise.all([styleOf('filters-style'), styleOf('table-style')]) : null);
wide.addEventListener('change', () => void dress());
const [initial] = await Promise.all([stateIn(location.search), dress()]);

function Figures({ request, href }: { request: object; href: string }) {
  const sum = usePart<SumResponse>('Sales/Order/Sum', request);
  if (sum.problem) return <div data-size="4"><Shown part={sum}>{() => null}</Shown></div>;
  const tile = (label: string, value: string | undefined) => <div className="host-tile-place"><KpiTile label={label} value={value ?? ''} loading={!sum.answer || sum.isOld} href={href} action={text('Open')} /></div>;
  const { Orders = 0, Total = 0, Average, Lines = 0 } = sum.answer ?? {};
  return <>{tile(text('Orders'), count(Orders))}{tile(text('Total'), money(Total))}{tile(text('Average'), Average === undefined ? '-' : money(Average))}{tile(text('Lines'), count(Lines))}</>;
}

const CHARTS_WAIT = [1, 2].map(at => <div key={at} data-size="2"><section className="host-card"><div className="host-card-head"><h2><Skeleton /></h2></div><div className="host-chart-place" aria-busy="true"><Skeleton /></div></section></div>);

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
  const request = toRequest(filters, zone);
  const href = listOf(filters);
  return (
    <>
      <h1 className="lz-in-content">{text('Title')}</h1>
      <Suspense fallback={<div className="host-filters-place" data-look={look.look} aria-busy="true"><Skeleton /></div>}><OrderFilters filters={filters} look={look} onFilters={change} onLook={next => show({ filters, look: next })} /></Suspense>
      <div className="host-board">
        <Figures request={request} href={href} />
        <Suspense fallback={CHARTS_WAIT}><OrderCharts request={request} filters={filters} onChange={change} /></Suspense>
        <div data-size="4"><Suspense fallback={<div className="host-card" aria-busy="true"><Skeleton /></div>}><OrderLatest request={request} href={href} /></Suspense></div>
      </div>
    </>
  );
}

createRoot(document.getElementById('analysis')!).render(inPage(<Analysis />));
