/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { ItemList, type ItemListProps } from '../content/content';
import { toned } from '../description/Toned';
import { textIn } from '../description/shown';
import { Button, Callout, useReader, useTexts } from '../index';
import { Nothing, SmartFrame, type SmartFrameProps } from './SmartFrame';
import { SortMenu } from './SortMenu';

export interface SmartListProps<Row extends object> extends SmartFrameProps<Row>, Pick<ItemListProps, 'current' | 'chosen' | 'onChoose'> {
  /** What the list shows: "Products". */
  label: string;
  rowId: (row: Row) => string;
  /** The field in large letters. Without it, the first one. */
  title?: string | undefined;
  /** The fields below it, with their names. Without it, the two that follow. */
  text?: readonly string[] | undefined;
  /** The field at the end of the line, such as a price or a state. */
  value?: string | undefined;
  /** Records with the same value of this field stand together. Let the server put them in this order. */
  group?: string | undefined;
  /** Where a record leads. */
  href?: ((row: Row) => string | undefined) | undefined;
  /** Own parts by the names of the fields, such as a badge for a state. `text` is what would stand there. */
  cells?: Readonly<Record<string, (row: Row, text: string) => ReactNode>> | undefined;
  /** A picture or an icon before the record. */
  media?: ((row: Row) => ReactNode) | undefined;
  actions?: ((row: Row) => ReactNode) | undefined;
}

/** The records of `SmartTable` as a list, for a narrow place or a phone. The same description and the same questions to the server. */
export function SmartList<Row extends object>({ data, label, rowId, title, text, value, group, href, cells = {}, media, actions, current, chosen, onChoose, empty, ...frame }: SmartListProps<Row>) {
  const reader = useReader();
  const texts = useTexts();
  const { description: { fields }, rows, busy, error } = data;
  const textOf = (row: Row, name: string) => {
    const field = fields.find(one => one.name === name);
    return field ? textIn(field, row, data.choicesOf(field), reader) : '';
  };
  const partOf = (row: Row, name: string): ReactNode => cells[name]?.(row, textOf(row, name)) ?? toned(textOf(row, name), (row as Record<string, unknown>)[name], fields.find(one => one.name === name) && data.choicesOf(fields.find(one => one.name === name)!));
  /* A field that this person may not read is not in the description, so its place stays empty. */
  const isKnown = (name: string) => fields.some(one => one.name === name);
  const head = title ?? fields[0]?.name ?? '';
  const below = (text ?? fields.map(one => one.name).filter(name => name !== head && name !== value && name !== group).slice(0, 2)).filter(isKnown);
  return (
    <SmartFrame {...frame} data={data} columns={<SortMenu data={data} />}>
      {error ? <Callout tone="danger" title={error} announce actions={<Button size="sm" onClick={data.reload}>{texts.tryAgain}</Button>} /> : (
        <div aria-busy={busy || undefined}>
          <ItemList label={label} loading={busy && !rows.length} current={current} chosen={chosen} onChoose={onChoose} empty={<Nothing data={data} empty={empty} />}
            items={rows.map(row => ({
              id: rowId(row), title: textOf(row, head), href: href?.(row), media: media?.(row), actions: actions?.(row), group: group && isKnown(group) ? textOf(row, group) || undefined : undefined,
              value: value && isKnown(value) ? <bdi className="lz-num">{partOf(row, value)}</bdi> : undefined,
              text: below.map(name => ({ name, part: partOf(row, name) })).filter(one => one.part !== '').map(({ name, part }, at) => <span key={name}>{at ? ' · ' : null}{fields.find(one => one.name === name)!.label}: <bdi>{part}</bdi></span>),
            }))} />
        </div>
      )}
    </SmartFrame>
  );
}
