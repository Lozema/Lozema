/** @jsxImportSource react */
import type { Reader } from '@lozema/core';
import type { ReactNode } from 'react';
import type { TableColumn } from '../simple-table/simple-table';
import { textIn, type SmartChoice } from './shown';
import { toned } from './Toned';
import type { DescribedData } from './types';

export interface DescribedColumnsOptions<Row> {
  /** Only these fields, in this order. One that this person may not see is left out. */
  names?: readonly string[] | undefined;
  /** What the values are called, by the names of the fields, where the server did not say it. */
  choices?: Readonly<Record<string, readonly SmartChoice[]>> | undefined;
  /** Where the first column leads, or `null` for a row without a page. */
  href?: ((row: Row) => string | null) | undefined;
  /** Own cells by the names of the fields. `text` is what would stand there. */
  cells?: Readonly<Record<string, (row: Row, text: string) => ReactNode>> | undefined;
}

/** The columns of a `SimpleTable` from what the server says about a list: names, formats, badges and rights. For a few records that a page has already; `SmartTable` also asks for them. */
export function describedColumns<Row extends object>({ fields }: DescribedData, reader: Reader, { names = fields.map(one => one.name), choices = {}, href, cells = {} }: DescribedColumnsOptions<Row> = {}): TableColumn<Row>[] {
  return names.flatMap(name => fields.filter(one => one.name === name)).map((field, at) => {
    const { name, label, kind, sortable } = field;
    const values = choices[name] ?? field.choices;
    const isNumber = kind === 'number';
    const isInDigits = isNumber || kind === 'date' || kind === 'moment';
    return {
      id: name, title: label, number: isNumber && !field.identifies, sortable,
      cell: row => {
        const text = textIn(field, row, values, reader);
        const shown = cells[name]?.(row, text) ?? <bdi className={isInDigits ? 'lz-num' : undefined}>{toned(text, (row as Record<string, unknown>)[name], values) || '–'}</bdi>;
        const to = at === 0 ? href?.(row) : null;
        return to ? <a href={to}>{shown}</a> : shown;
      },
    };
  });
}
