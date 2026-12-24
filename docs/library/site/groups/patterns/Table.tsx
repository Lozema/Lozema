/** @jsxImportSource react */
/* The short table of the page patterns. On a phone each row is a card. For long lists use the grid of the application. */
/* oxlint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role -- on a phone the rows are drawn as cards, and a browser then forgets what a table is */
import { Checkbox, Icon, useTexts } from '@lozema/react';
import type { ReactNode } from 'react';

export interface Column<Row> {
  id: string;
  title: string;
  render: (row: Row) => ReactNode;
  /** Numbers stand at the end of the cell. */
  number?: boolean | undefined;
  sortable?: boolean | undefined;
}
export interface Sort { id: string; down: boolean }
export interface TableProps<Row> {
  label: string;
  /** The first column names the row. */
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  rowId: (row: Row) => string;
  sort?: Sort | undefined;
  onSort?: ((sort: Sort) => void) | undefined;
  selected?: readonly string[] | undefined;
  onSelect?: ((ids: string[]) => void) | undefined;
  /** The name of a row for its check box. */
  rowName?: ((row: Row) => string) | undefined;
  /** The row that is open beside the table. */
  current?: string | undefined;
}

export function Table<Row>({ label, columns, rows, rowId, sort, onSort, selected = [], onSelect, rowName = rowId, current }: TableProps<Row>) {
  const texts = useTexts();
  const ids = rows.map(rowId);
  const chosen = ids.filter(id => selected.includes(id)).length;
  /* The roles are written out, because a table that is drawn as cards loses them. */
  return (
    <table className="pattern-table" role="table" aria-label={label}>
      <thead role="rowgroup">
        <tr role="row">
          {onSelect ? <th role="columnheader" scope="col" className="pattern-check"><Checkbox label={<span className="lz-sr">{texts.selectAll}</span>} checked={chosen > 0 && chosen === ids.length} mixed={chosen > 0 && chosen < ids.length} onChange={isOn => onSelect(isOn ? ids : [])} /></th> : null}
          {columns.map(({ id, title, number, sortable }) => (
            <th key={id} role="columnheader" scope="col" className={number ? 'pattern-number' : undefined} aria-sort={sort?.id === id ? (sort.down ? 'descending' : 'ascending') : undefined}>
              {sortable && onSort ? (
                <button type="button" className="pattern-sort" onClick={() => onSort({ id, down: sort?.id === id && !sort.down })}>{title}{sort?.id === id ? <Icon name={sort.down ? 'down' : 'up'} /> : null}</button>
              ) : title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(row => {
          const id = rowId(row);
          return (
            <tr key={id} role="row" aria-current={id === current || undefined} data-chosen={selected.includes(id) || undefined}>
              {onSelect ? <td role="cell" className="pattern-check"><Checkbox label={<span className="lz-sr">{rowName(row)}</span>} checked={selected.includes(id)} onChange={isOn => onSelect(isOn ? [...selected, id] : selected.filter(one => one !== id))} /></td> : null}
              {columns.map(({ id: column, title, render, number }, at) => {
                const Cell = at === 0 ? 'th' : 'td';
                return (
                  <Cell key={column} role={at === 0 ? 'rowheader' : 'cell'} scope={at === 0 ? 'row' : undefined} className={number ? 'pattern-number' : undefined}>
                    <span className="pattern-label" aria-hidden="true">{title}</span>
                    <span>{render(row)}</span>
                  </Cell>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
