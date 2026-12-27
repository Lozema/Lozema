/** @jsxImportSource react */
import { fromMoment } from '@lozema/core';
import { ChartChoice } from '@lozema/react/chart-choice';
import { BarChart, ColumnChart } from '@lozema/react/charts';
import { conditionChart } from '@lozema/react/visual-filters';
import { stringFormat } from '@serenity-is/corelib';
import { reader, zone } from '../../Shared/page.tsx';
import { usePart } from '../../Shared/usePart.ts';
import { Card, conditions, count, Shown, text, title } from './analysisParts.tsx';
import { namesOf, periodOf, unitOf, without, type PartsResponse, type TimesResponse } from './orderAnalysis.ts';
import { withMeaning } from './orderConditions.ts';
import type { Filters } from './orderList.ts';

const customer = conditions.find(field => field.name === 'CustomerName')!;

function OverTime({ request, filters, onChange }: { request: object; filters: Filters; onChange: (part: Partial<Filters>) => void }) {
  const part = usePart<TimesResponse>('Sales/OrderAnalysis/Times', { ...request, TimeZone: zone });
  /* A single part cannot be divided any more. */
  const canChoose = !part.isOld && (part.answer?.Times.length ?? 0) > 1;
  return (
    <Card name={text('OverTime')} note={canChoose ? text('OverTimeHint') : null}>
      <Shown part={part} isEmpty={answer => answer.Times.length === 0}>{({ Times }) => (Times.length === 0 ? <p>{text('None')}</p> : (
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
      <Shown part={part} isEmpty={answer => answer.Parts.length === 0}>{({ Parts }) => (Parts.length === 0 ? <p>{text('None')}</p> : (
        <ChartChoice label={title('CustomerName')} chosen={chosen} onChosen={onChosen} single list={false}>
          <BarChart title={text('Customers')} summary="" axis={title('CustomerName')} categories={Parts.map(one => one.Id)} series={[{ id: 'orders', name: text('Orders'), values: Parts.map(one => one.Orders) }]} />
        </ChartChoice>
      ))}</Shown>
    </Card>
  );
}

/** The two charts of the page. A press on either is a filter for everything on it. */
export default function OrderCharts({ request, filters, onChange }: { request: object; filters: Filters; onChange: (part: Partial<Filters>) => void }) {
  return (
    <>
      <div data-size="2"><OverTime request={request} filters={filters} onChange={onChange} /></div>
      <div data-size="2"><Customers filters={filters} onChange={onChange} /></div>
    </>
  );
}
