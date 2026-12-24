/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { reader } from '../../Shared/page.tsx';
import { todayHere } from '../client.ts';
import { dayName, Hours } from './Entries.tsx';
import { sheetOf, sumOf, type Entry } from './hours.ts';
import { text } from './time.ts';

export interface Week { first: string; last: string; days: string[] }

/** The week as a table: a line for each task, a column for each day. A phone shows the days below it only. */
export function Sheet({ entries, week }: { entries: readonly Entry[]; week: Week }) {
  const lines = sheetOf(entries);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than its place must scroll with the keyboard
    <section className="host-scroll time-sheet" aria-label={text('Sheet')} tabIndex={0}>
      <table className="host-changes">
        <thead><tr><th scope="col">{text('Task')}</th>{week.days.map(day => <th key={day} scope="col" aria-current={day === todayHere() ? 'date' : undefined}>{dayName(day)}<br /><bdi className="lz-num" dir="ltr">{formatDate(day, reader).slice(0, 5)}</bdi></th>)}<th scope="col">{text('Total')}</th></tr></thead>
        <tbody>{lines.map(line => (
          <tr key={line.TaskId ?? 0}>
            <th scope="row">{line.TaskId ? <a href={`?task=${line.TaskId}`}><bdi>{line.Title}</bdi></a> : text('HiddenTask')}</th>
            {week.days.map(day => <td key={day}>{line.days.has(day) ? <Hours minutes={line.days.get(day)!} /> : null}</td>)}
            <td><strong><Hours minutes={line.Minutes} /></strong></td>
          </tr>
        ))}</tbody>
        <tfoot><tr><th scope="row">{text('Total')}</th>{week.days.map(day => { const sum = sumOf(entries.filter(one => one.Day.startsWith(day))); return <td key={day}>{sum ? <Hours minutes={sum} /> : null}</td>; })}<td><strong><Hours minutes={sumOf(entries)} /></strong></td></tr></tfoot>
      </table>
    </section>
  );
}

export const Sums = ({ entries }: { entries: readonly Entry[] }) => (
  <dl className="time-sums">
    <div><dt>{text('Total')}</dt><dd><Hours minutes={sumOf(entries)} /></dd></div>
    <div><dt>{text('Billable')}</dt><dd><Hours minutes={sumOf(entries.filter(one => one.IsBillable))} /></dd></div>
    <div><dt>{text('State_submitted')}</dt><dd><Hours minutes={sumOf(entries.filter(one => one.State === 'submitted'))} /></dd></div>
    <div><dt>{text('State_approved')}</dt><dd><Hours minutes={sumOf(entries.filter(one => one.State === 'approved'))} /></dd></div>
  </dl>
);
