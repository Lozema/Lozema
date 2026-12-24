/** @jsxImportSource react */
import { addDays, addMonths, formatDate } from '@lozema/core';
import { Button, Callout, DateRangePicker, EmptyState, Field, Select, Skeleton, type DateRange } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { reader } from '../../Shared/page.tsx';
import { may, todayHere } from '../client.ts';
import { dayName, Hours } from './Entries.tsx';
import { sumOf, type Sum } from './hours.ts';
import { text, useAnswer } from './time.ts';

type Scope = 'mine' | 'people' | 'work';
type By = 'task' | 'project' | 'day' | 'person';
const LONGEST = 366;

const Row = ({ row, by, hasEstimate }: { row: Sum; by: By; hasEstimate: boolean }) => (
  <tr>
    <th scope="row">
      {row.Day ? <>{dayName(row.Day)} <bdi className="lz-num" dir="ltr">{formatDate(row.Day, reader)}</bdi></>
        : row.Name ? (by === 'task' ? <a href={`?task=${row.Id}`}><bdi>{row.Name}</bdi></a> : <bdi>{row.Name}</bdi>) : text(by === 'project' ? 'NoProject' : 'HiddenTask')}
    </th>
    <td><Hours minutes={row.Minutes} /></td><td><Hours minutes={row.Billable} /></td><td><Hours minutes={row.Approved} /></td>
    {hasEstimate ? <td>{row.Estimated ? <Hours minutes={row.Estimated} /> : '—'}</td> : null}
  </tr>
);

/** Sums of a period: the own hours, those of the people the reader reviews, or all hours on the work that the reader sees. */
export default function TimeReport() {
  const [today] = useState(todayHere);
  const [range, setRange] = useState<DateRange>({ from: `${today.slice(0, 8)}01`, to: today });
  const [isWrong, setWrong] = useState(false);
  const [scope, setScope] = useState<Scope>('mine');
  const [by, setBy] = useState<By>('task');
  /* While a period is being typed the last one stays. */
  const [asked, setAsked] = useState({ From: range.from!, To: range.to! });
  const { answer, problem, isOld, again } = useAnswer<ServiceResponse & { Rows: Sum[] }>('Report', { ...asked, Scope: scope, By: by });
  const rows = answer?.Rows ?? [];
  const hasEstimate = by === 'task' || by === 'project';
  const scopes: Scope[] = ['mine', ...(may('TaskTimeReview') ? ['people' as const] : []), 'work'];
  const groups: By[] = ['task', 'project', 'day', ...(scope === 'people' ? ['person' as const] : [])];
  const monthAgo = addMonths(`${today.slice(0, 8)}01`, -1);
  return (
    <>
      <div className="time-asked">
        <Field label={text('Period')}><DateRangePicker value={range} max={today} maxDays={LONGEST}
          presets={[{ text: text('ThisMonth'), range: { from: `${today.slice(0, 8)}01`, to: today } }, { text: text('LastMonth'), range: { from: monthAgo, to: addDays(`${today.slice(0, 8)}01`, -1) } }, { text: text('ThisYear'), range: { from: `${today.slice(0, 5)}01-01`, to: today } }]}
          onChange={(value, wrong) => { setRange(value); setWrong(wrong !== null); if (!wrong && value.from && value.to) setAsked({ From: value.from, To: value.to }); }} /></Field>
        <Field label={text('Whose')}><Select required value={scope} items={scopes.map(value => ({ value, text: text(`Scope_${value}`) }))} onChange={value => { setScope((value ?? 'mine') as Scope); if (value !== 'people' && by === 'person') setBy('task'); }} /></Field>
        <Field label={text('GroupBy')}><Select required value={by} items={groups.map(value => ({ value, text: text(`By_${value}`) }))} onChange={value => setBy((value ?? 'task') as By)} /></Field>
      </div>
      {scope === 'work' ? <p className="task-about">{text('WorkNote')}</p> : null}
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout> : null}
      {!answer ? (problem ? null : <Skeleton shape="record" />) : rows.length ? (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than its place must scroll with the keyboard
        <section className="host-scroll" aria-label={text('Report')} aria-busy={isOld || isWrong} tabIndex={0}>
          <table className="host-changes time-report">
            <thead><tr><th scope="col">{text(`By_${by}`)}</th><th scope="col">{text('Actual')}</th><th scope="col">{text('Billable')}</th><th scope="col">{text('State_approved')}</th>{hasEstimate ? <th scope="col">{text('EstimatedWhole')}</th> : null}</tr></thead>
            <tbody>{rows.map(row => <Row key={row.Day ?? row.Id ?? 0} row={row} by={by} hasEstimate={hasEstimate} />)}</tbody>
            <tfoot><tr><th scope="row">{text('Total')}</th><td><Hours minutes={sumOf(rows)} /></td><td><Hours minutes={rows.reduce((sum, one) => sum + one.Billable, 0)} /></td><td><Hours minutes={rows.reduce((sum, one) => sum + one.Approved, 0)} /></td>{hasEstimate ? <td>—</td> : null}</tr></tfoot>
          </table>
        </section>
      ) : <EmptyState kind="noData" title={text('NothingRecorded')} />}
    </>
  );
}
