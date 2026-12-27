/** @jsxImportSource react */
import { useState } from 'react';
import type { CalendarCard } from '../calendar-parts/calendar-parts';
import type * as Charts from '../charts/charts';
import { shownAs } from '../description/shown';
import { useReader } from '../index';
import type { SimpleTable } from '../simple-table/simple-table';
import type { CalendarCardData, ChartCard, TableCard } from './cards';

/* From the words of a card to the properties of the component that draws them. The component itself comes later, so only its type stands here. */

export const drawnWith = ({ BarChart, ColumnChart, LineChart }: typeof Charts) => function Drawing({ card: { look, title, summary, axis, categories, series }, format }: { card: ChartCard; format: (value: number) => string }) {
  const chart = { title, summary, axis, categories, series: series.map((one, at) => ({ ...one, id: String(at) })), format };
  /* A line joins what follows each other in time. */
  return look === 'bars' ? <BarChart {...chart} /> : look === 'line' ? <LineChart {...chart} time /> : <ColumnChart {...chart} />;
};

type Row = TableCard['rows'][number] & { id: string };
export const rowsIn = (Table: typeof SimpleTable) => function Rows({ card: { title, columns, rows } }: { card: TableCard }) {
  const reader = useReader();
  const textOf = ({ cells }: Row, at: number) => {
    const { kind = 'text', currency = null, decimals = null } = columns[at]!;
    return shownAs({ name: '', label: '', kind, currency, decimals }, cells[at], null, reader) || '–';
  };
  const cellOf = (row: Row, at: number, isNumber: boolean) => {
    const shown = <bdi className={isNumber ? 'lz-num' : undefined}>{textOf(row, at)}</bdi>;
    return at === 0 && row.href ? <a href={row.href}>{shown}</a> : shown;
  };
  return (
    <Table<Row>
      label={title} rows={rows.map((row, at) => ({ ...row, id: String(at) }))} rowId={row => row.id} rowName={row => textOf(row, 0)}
      columns={columns.map(({ title: name, kind }, at) => ({ id: String(at), title: name, number: kind === 'number', cell: (row: Row) => cellOf(row, at, kind === 'number') }))}
    />
  );
};

export const monthIn = (Calendar: typeof CalendarCard) => function Month({ card: { title, href, day, events }, level }: { card: CalendarCardData; level: 2 | 3 | 4 }) {
  const [chosen, setChosen] = useState(() => day ?? new Date().toLocaleDateString('sv-SE'));
  return <Calendar title={title} href={href} level={level} events={events.map((one, at) => ({ ...one, id: String(at) }))} day={chosen} onDayChange={setChosen} />;
};
