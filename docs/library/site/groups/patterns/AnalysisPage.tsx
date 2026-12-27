/** @jsxImportSource react */
/* oxlint-disable react/no-unstable-nested-components -- the cells of a table are functions that return a part of a row, not components */
import { formatMoney } from '@lozema/core';
import { Badge, Button, Callout, DateText, EmptyState, PageHeader, Skeleton, useFilters, useReader } from '@lozema/react';
import { ChartChoice } from '@lozema/react/chart-choice';
import { ColumnChart, KpiTile } from '@lozema/react/charts';
import { Card } from '@lozema/react/content';
import { readConditions, useConditionFilters, type FilterCondition, type FilterField } from '@lozema/react/filter-set';
import { Pager, SimpleTable } from '@lozema/react/simple-table';
import { conditionChart, VisualFilterBar } from '@lozema/react/visual-filters';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { countBy, ordersOf, type FieldName, type Question } from './analysis';
import { allOrders, statuses, type Order } from './orders';
import { PageState, type PatternProps } from './PageState';
import { useNumber, type Words } from './words';

const PAGE = 8;

interface Part<Answer> { answer: Answer | null; isOld: boolean; hasFailed: boolean; retry: () => void }
/** One part of the page with its own request. The last answer stays in view until the new one is there. */
function usePart<Answer>(question: string, load: (question: string) => Promise<Answer>): Part<Answer> {
  const [last, setLast] = useState<{ question: string; answer: Answer } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const turn = useRef(0);
  const run = (asked: string) => {
    turn.current += 1;
    const own = turn.current;
    load(asked).then(
      answer => {
        /* An answer to an earlier question does not replace a later one. */
        if (own !== turn.current) return;
        setLast({ question: asked, answer });
        setFailed(null);
      },
      () => { if (own === turn.current) setFailed(asked); },
    );
  };
  const start = useEffectEvent(run);
  useEffect(() => { start(question); }, [question]);
  return { answer: last?.answer ?? null, isOld: last?.question !== question, hasFailed: failed === question, retry: () => { setFailed(null); run(question); } };
}

/** Waiting, an answer, or an error with another try, in the place of this part alone. */
function Shown<Answer>({ t, part, children }: { t: Words; part: Part<Answer>; children: (answer: Answer) => ReactNode }) {
  if (part.hasFailed) return <div data-shows="error"><Callout tone="danger" announce title={t('تعذر تحميل هذا الجزء', 'This part could not be loaded')} actions={<Button size="sm" icon="refresh" onClick={part.retry}>{t('إعادة المحاولة', 'Try again')}</Button>}>{t('باقي الصفحة يعمل.', 'The rest of the page works.')}</Callout></div>;
  if (part.answer === null) return <div aria-busy="true" data-shows="loading"><Skeleton shape="card" /></div>;
  return <div aria-busy={part.isOld || undefined}>{children(part.answer)}</div>;
}

export function AnalysisPage({ t, state = 'ready' }: PatternProps) {
  const number = useNumber();
  const reader = useReader();
  /* Everything that is chosen stands in the address. It is still there after a reload, and the link shows somebody else the same. */
  const { values, set } = useFilters({ q: '', where: '', look: 'charts', shown: ['status', 'customer', 'date'], page: '1' }, { resets: [] });
  /* In the example the first answer fails when the state of the page is an error. */
  const tries = useRef(0);
  const money = (value: number) => formatMoney(value, 'SAR', reader);
  const orders = t('الطلبات', 'Orders');

  const fields: readonly FilterField[] = [
    { name: 'status', text: t('الحالة', 'Status'), type: 'choice', items: Object.entries(statuses).map(([value, { name }]) => ({ value, text: t(...name) })) },
    { name: 'customer', text: t('العميل', 'Customer'), type: 'choice', items: [...new Map(allOrders.map(({ customerId, customer }) => [customerId, customer]))].map(([value, name]) => ({ value, text: t(...name) })) },
    { name: 'date', text: t('يوم الطلب', 'Day of the order'), type: 'date' },
  ];
  const where = readConditions(values.where, fields);
  const setWhere = (next: readonly FilterCondition[]) => set({ where: next.length ? JSON.stringify(next) : '', page: '1' });
  /* In an application each of these is a request with the body { Criteria, ContainsText }. */
  const chartOf = (name: FieldName, kind: 'bar' | 'donut') => {
    const field = fields.find(one => one.name === name)!;
    return conditionChart(field, fields, where, setWhere, {
      kind, measure: orders, search: values.q,
      /* The largest five first. A chart follows every filter but its own. */
      load: () => Promise.resolve(countBy(t, name, { search: values.q, where: where.filter(one => one.field !== name) }).toSorted((a, b) => b.value - a.value).slice(0, 5).map(one => ({ ...one, name: field.items?.find(({ value }) => value === one.id)?.text }))),
    });
  };
  const days = chartOf('date', 'bar');

  const ask = (question: Question) => JSON.stringify(question);
  const chosen = ask({ search: values.q, where });
  const answer = (question: string) => ordersOf(t, JSON.parse(question) as Question);
  const figures = usePart(chosen, question => {
    const found = answer(question);
    return Promise.resolve({ count: found.length, total: found.reduce((sum, { total }) => sum + total, 0), largest: Math.max(0, ...found.map(one => one.total)) });
  });
  const list = usePart(chosen, question => Promise.resolve(answer(question)));
  const time = usePart(ask({ search: values.q, where: where.filter(({ field }) => field !== 'date') }), question => {
    if (state === 'loading') return new Promise<ReturnType<typeof countBy>>(() => {});
    tries.current += 1;
    if (state === 'error' && tries.current === 1) return Promise.reject(new Error('The server did not answer'));
    return Promise.resolve(countBy(t, 'date', JSON.parse(question) as Question).toSorted((a, b) => a.id.localeCompare(b.id)));
  });

  const filters = useConditionFilters(fields, where, setWhere);
  const title = t('تحليل الطلبات', 'Order analysis');
  if (state === 'denied') return <><PageHeader title={title} /><PageState t={t} state="denied">{null}</PageState></>;
  if (state === 'empty') return <><PageHeader title={title} /><PageState t={t} state="empty" empty={<EmptyState kind="noData" title={t('لا طلبات بعد', 'No orders yet')} text={t('تظهر الأرقام مع أول طلب.', 'The figures come with the first order.')} />}>{null}</PageState></>;

  const { count = 0, total = 0, largest = 0 } = figures.answer ?? {};
  const tile = (label: string, value: string) => <KpiTile label={label} value={value} loading={figures.isOld} href="#analysis-orders" action={t('عرض هذه الطلبات', 'Show these orders')} />;
  const page = Number(values.page) || 1;
  return (
    <>
      <PageHeader title={title} />
      <div className="pattern">
        <VisualFilterBar
          filters={filters} charts={[chartOf('status', 'donut'), chartOf('customer', 'bar')]}
          look={values.look === 'fields' ? 'fields' : 'charts'} onLook={look => set({ look })}
          shown={values.shown} usual={['status', 'customer', 'date']} onShown={shown => set({ shown })}
          search={values.q} onSearch={q => set({ q, page: '1' })} placeholder={t('الرقم أو العميل', 'Number or customer')}
          onClear={() => set({ q: '', where: '', page: '1' })}
        />
        <div className="pattern-board">
          {tile(orders, number(count))}
          {tile(t('الإجمالي', 'Total'), money(total))}
          {tile(t('متوسط الطلب', 'Average order'), count ? money(total / count) : '-')}
          {tile(t('أكبر طلب', 'Largest order'), money(largest))}
          <div data-size="4">
            <Card title={t('الطلبات حسب اليوم', 'Orders by day')}>
              <Shown t={t} part={time}>{parts => (
                <ChartChoice label={t('يوم الطلب', 'Day of the order')} chosen={days.chosen} onChosen={days.onChosen} single list={false}>
                  <ColumnChart time title={t('الطلبات حسب اليوم', 'Orders by day')} summary={t('اختر يومًا لتصفية الصفحة كلها به.', 'Choose a day to filter the whole page by it.')} axis={t('اليوم', 'Day')} categories={parts.map(({ id }) => id)} series={[{ id: 'orders', name: orders, values: parts.map(({ value }) => value) }]} />
                </ChartChoice>
              )}</Shown>
            </Card>
          </div>
          <div data-size="4" id="analysis-orders">
            <Card title={list.answer && !list.isOld ? `${orders} (${number(list.answer.length)})` : orders}>
              <Shown t={t} part={list}>{found => (found.length ? (
                <>
                  <SimpleTable<Order> label={orders} rows={found.slice((page - 1) * PAGE, page * PAGE)} rowId={row => row.id} rowName={row => `${t('طلب', 'Order')} ${row.id}`} columns={[
                    { id: 'id', title: t('الطلب', 'Order'), cell: row => <a className="lz-num" href={`#order-${row.id}`}>{row.id}</a> },
                    { id: 'customer', title: t('العميل', 'Customer'), cell: row => <bdi>{t(...row.customer)}</bdi> },
                    { id: 'date', title: t('التاريخ', 'Date'), cell: row => <DateText value={row.date} /> },
                    { id: 'status', title: t('الحالة', 'Status'), cell: row => <Badge tone={statuses[row.status].tone}>{t(...statuses[row.status].name)}</Badge> },
                    { id: 'total', title: t('الإجمالي', 'Total'), number: true, cell: row => <bdi className="lz-num">{money(row.total)}</bdi> },
                  ]} />
                  <Pager page={page} pageSize={PAGE} total={found.length} onChange={next => set({ page: String(next.page) })} />
                </>
              ) : <EmptyState kind="noResults" action={<Button onClick={() => set({ q: '', where: '', page: '1' })}>{t('مسح البحث والمرشحات', 'Clear search and filters')}</Button>} />)}</Shown>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
