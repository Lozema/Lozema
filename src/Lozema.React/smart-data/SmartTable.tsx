/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { textIn } from '../description/shown';
import { toned } from '../description/Toned';
import { ColumnChooser } from '../grid-tools/grid-panels';
import { useReader } from '../index';
import { SimpleTable, type SimpleTableProps, type TableColumn, type TableSort } from '../simple-table/simple-table';
import { Nothing, SmartFrame, type SmartFrameProps } from './SmartFrame';
import { usualColumns } from './useSmartData';

export interface SmartTableProps<Row extends object> extends SmartFrameProps<Row>, Pick<SimpleTableProps<Row>, 'label' | 'hasCaption' | 'rowId' | 'rowName' | 'rowMenu' | 'selected' | 'onSelect' | 'canSelect' | 'details' | 'view' | 'density' | 'striped'> {
  /** Where the first column leads, or `null` for a row without a page. */
  href?: ((row: Row) => string | null) | undefined;
  /** Own cells by the names of the fields, such as a badge for a state. `text` is what would stand there. */
  cells?: Readonly<Record<string, (row: Row, text: string) => ReactNode>> | undefined;
}

const sortOf = (text: string | undefined): TableSort | null => (text ? { column: text.replace(/ desc$/i, ''), isDown: / desc$/i.test(text) } : null);

/** A list page from what the server says about it: the columns with their names, formats and order, the filters, the views and the pages. */
export function SmartTable<Row extends object>({ data, href, cells = {}, placeholder, views, tools, sizes, empty, ...table }: SmartTableProps<Row>) {
  const reader = useReader();
  const { description: { fields }, content, change } = data;
  const all = usualColumns(data.description);
  /* A column that is new since the view was saved comes at the end. */
  const chosen = content.columns ? [...content.columns, ...all.filter(one => !content.columns!.some(({ id }) => id === one.id))] : all;
  const fieldOf = (id: string) => fields.find(one => one.name === id)!;
  /* The first field names the record: it stays first, in the table and in its card. */
  const first = fields[0]?.name;
  const columns = chosen.filter(one => one.isShown || one.id === first).map(({ id }): TableColumn<Row> => {
    const field = fieldOf(id);
    const cell = (row: Row) => {
      const text = textIn(field, row, data.choicesOf(field), reader);
      const own = cells[id];
      const shown = own ? own(row, text) : <bdi className={field.kind === 'number' ? 'lz-num' : undefined}>{toned(text, (row as Record<string, unknown>)[id], data.choicesOf(field)) || '–'}</bdi>;
      const to = id === first ? href?.(row) : null;
      return to ? <a href={to}>{shown}</a> : shown;
    };
    return { id, title: field.label, number: field.kind === 'number', sortable: field.sortable, cell };
  });
  return (
    <SmartFrame data={data} placeholder={placeholder} views={views} tools={tools} sizes={sizes} columns={(
      <ColumnChooser canPin={false} iconOnly columns={chosen.map(one => ({ ...one, title: fieldOf(one.id).label, isFixed: one.id === first, isPinned: one.id === first ? 'start' as const : undefined }))}
        onChange={next => change({ columns: next.map(({ id, isShown }) => ({ id, isShown })) })} onUsual={() => change({ columns: undefined })} />
    )}>
      <SimpleTable {...table} columns={columns} rows={data.rows} pinFirst busy={data.busy} error={data.error} onRetry={data.reload} empty={<Nothing data={data} empty={empty} />}
        sort={sortOf(content.sort?.[0])} onSort={sort => change({ sort: sort ? [sort.isDown ? `${sort.column} desc` : sort.column] : undefined })} />
    </SmartFrame>
  );
}
