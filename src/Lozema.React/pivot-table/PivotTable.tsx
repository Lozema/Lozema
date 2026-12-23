/** @jsxImportSource react */
import { compareTexts, formatNumber, type Language } from '@lozema/core';
import { useMemo, useState } from 'react';
import { Button, Callout, EmptyState, Field, Icon, Select, useReader } from '../index';
import { makePivot, pivotCsv, type PivotField, type PivotLayout, type PivotLine, type PivotRow } from './pivot';

const words = {
  ar: { rows: 'الصفوف', second: 'ثم حسب', column: 'الأعمدة', measure: 'القيم', none: 'بدون', count: 'عدد السجلات', sum: 'مجموع #', total: 'الإجمالي', empty: 'فارغ', download: 'تنزيل CSV', tooMany: 'هذا الحقل له قيم كثيرة (#) ولا يصلح للأعمدة. ضعه في الصفوف.' },
  en: { rows: 'Rows', second: 'Then by', column: 'Columns', measure: 'Values', none: 'None', count: 'Number of records', sum: 'Sum of #', total: 'Total', empty: 'Empty', download: 'Download CSV', tooMany: 'This field has too many values (#) for columns. Put it in the rows.' },
} satisfies Record<Language, Record<string, string>>;
/** More columns than this cannot be read. */
const MOST = 50;

export interface PivotTableProps {
  /** What is summarized: "Orders of this month". It names the table and the file. */
  label: string;
  records: readonly PivotRow[];
  fields: readonly PivotField[];
  value: PivotLayout;
  onChange: (value: PivotLayout) => void;
  /** When a server has already added up the records: the field that says how many a row stands for, and what they are called, such as "Number of orders". */
  count?: { field: string; title: string } | undefined;
  /** Writes a sum, such as an amount of money. `measure` is `null` for a count. */
  format?: ((value: number, measure: string | null) => string) | undefined;
}

/** Summarizes records by one or two fields down and one across. The person chooses the fields. */
export function PivotTable({ label, records, fields, value, onChange, count, format }: PivotTableProps) {
  const reader = useReader();
  const w = words[reader.language];
  const [closed, setClosed] = useState<readonly (string | null)[]>([]);
  const counted = count?.field ?? null;
  const pivot = useMemo(() => makePivot(records, fields, value, compareTexts(reader.language), counted), [records, fields, value, reader, counted]);
  const [first = '', second = ''] = value.rows;
  const groups = fields.filter(field => field.kind === 'group');
  const titleOf = (id: string) => fields.find(field => field.id === id)?.title ?? id;
  const items = (used: readonly (string | null)[]) => groups.filter(field => !used.includes(field.id)).map(field => ({ value: field.id, text: field.title }));
  const none = { value: '', text: w.none };
  const isTooWide = pivot.columns.length > MOST;
  const show = (number: number | null) => <bdi className="lz-num">{number === null ? '–' : format ? format(number, value.measure) : formatNumber(number, reader)}</bdi>;
  const cells = ({ cells: list, total }: Pick<PivotLine, 'cells' | 'total'>) => (
    <>
      {list.map((cell, at) => <td key={at}>{show(cell)}</td>)}
      <td className="lz-pivot-total">{show(total)}</td>
    </>
  );
  const save = () => {
    const url = URL.createObjectURL(new Blob([pivotCsv(pivot, value.rows.map(titleOf), w)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${label}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="lz-pivot">
      <div className="lz-pivot-fields">
        <Field label={w.rows}><Select value={first} items={items([second, value.column])} onChange={next => {
          if (!next) return;
          setClosed([]);
          onChange({ ...value, rows: [next, ...(second ? [second] : [])] });
        }} /></Field>
        <Field label={w.second}><Select value={second} items={[none, ...items([first, value.column])]} onChange={next => onChange({ ...value, rows: next ? [first, next] : [first] })} /></Field>
        <Field label={w.column}><Select value={value.column ?? ''} items={[none, ...items([first, second])]} onChange={next => onChange({ ...value, column: next || null })} /></Field>
        <Field label={w.measure}><Select value={value.measure ?? ''} items={[{ value: '', text: count?.title ?? w.count }, ...fields.filter(field => field.kind === 'number').map(field => ({ value: field.id, text: w.sum.replace('#', field.title) }))]} onChange={next => onChange({ ...value, measure: next || null })} /></Field>
        <Button icon="download" aria-disabled={!records.length || undefined} onClick={() => {
          if (records.length) save();
        }}>{w.download}</Button>
      </div>
      {!records.length ? <EmptyState kind="noData" level={3} /> : isTooWide ? <Callout tone="warning" title={w.tooMany.replace('#', formatNumber(pivot.columns.length, reader))} announce /> : (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a wide table is scrolled with the keys
        <section className="lz-pivot-table" tabIndex={0} aria-label={label}>
          <table>
            <thead>
              <tr>
                <th scope="col">{value.rows.map(titleOf).join(' / ')}</th>
                {pivot.columns.map(column => <th key={column.value} scope="col"><bdi>{column.text ?? w.empty}</bdi></th>)}
                <th scope="col">{w.total}</th>
              </tr>
            </thead>
            {pivot.lines.map(outer => {
              const isOpen = !closed.includes(outer.value);
              return (
                <tbody key={outer.value}>
                  <tr className={second ? 'lz-pivot-group' : undefined}>
                    <th scope={second ? 'rowgroup' : 'row'}>
                      {second ? (
                        <button type="button" aria-expanded={isOpen} onClick={() => setClosed(isOpen ? [...closed, outer.value] : closed.filter(one => one !== outer.value))}>
                          <Icon name={isOpen ? 'down' : 'next'} /><bdi>{outer.text ?? w.empty}</bdi>
                        </button>
                      ) : <bdi>{outer.text ?? w.empty}</bdi>}
                    </th>
                    {cells(outer)}
                  </tr>
                  {second && isOpen ? outer.lines.map(inner => <tr key={inner.value} className="lz-pivot-inner"><th scope="row"><bdi>{inner.text ?? w.empty}</bdi></th>{cells(inner)}</tr>) : null}
                </tbody>
              );
            })}
            <tfoot><tr><th scope="row">{w.total}</th>{cells({ cells: pivot.totals, total: pivot.total })}</tr></tfoot>
          </table>
        </section>
      )}
    </div>
  );
}
