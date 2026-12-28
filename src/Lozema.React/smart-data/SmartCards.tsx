/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { Card, KeyValueList } from '../content/content';
import { textIn } from '../description/shown';
import { toned } from '../description/Toned';
import { Button, Callout, Skeleton, useReader, useTexts } from '../index';
import { Nothing, SmartFrame, type SmartFrameProps } from './SmartFrame';
import { SortMenu } from './SortMenu';

export interface SmartCardsProps<Row extends object> extends SmartFrameProps<Row> {
  /** What the cards show: "Products". */
  label: string;
  rowId: (row: Row) => string;
  /** The field at the top of a card. Without it, the one that C# calls the name, or the first one. */
  title?: string | undefined;
  /** The fields in a card, with their names. Without it, the first four others. */
  fields?: readonly string[] | undefined;
  /** The field beside the title, such as a state. */
  status?: string | undefined;
  /** Where a record leads. */
  href?: ((row: Row) => string | undefined) | undefined;
  /** Own parts by the names of the fields. `text` is what would stand there. */
  cells?: Readonly<Record<string, (row: Row, text: string) => ReactNode>> | undefined;
  /** At the foot of a card, such as its buttons. */
  actions?: ((row: Row) => ReactNode) | undefined;
  /** The level of the titles in the page. */
  level?: 2 | 3 | 4 | undefined;
}

/** The records of `SmartTable` as cards, for records that people look at one by one. The same description and the same questions to the server. */
export function SmartCards<Row extends object>({ data, label, rowId, title, fields: wanted, status, href, cells = {}, actions, level = 3, empty, ...frame }: SmartCardsProps<Row>) {
  const reader = useReader();
  const texts = useTexts();
  const { description, rows, busy, error } = data;
  const { fields, nameField } = description;
  /* A field that this person may not read is not in the description, and then not in the card. */
  const fieldOf = (name: string | null | undefined) => fields.find(one => one.name === name);
  const head = fieldOf(title) ?? fieldOf(nameField) ?? fields[0];
  const beside = fieldOf(status);
  const inside = wanted ? wanted.flatMap(name => fieldOf(name) ?? []) : fields.filter(one => one !== head && one !== beside).slice(0, 4);
  const partOf = (row: Row, field: (typeof fields)[number]) => {
    const text = textIn(field, row, data.choicesOf(field), reader);
    return cells[field.name]?.(row, text) ?? toned(text, (row as Record<string, unknown>)[field.name], data.choicesOf(field));
  };
  const cards = () => (rows.length ? (
    <ul className="lz-smart-cards" aria-label={label}>
      {rows.map(row => (
        <li key={rowId(row)}>
          <Card level={level} title={head ? textIn(head, row, data.choicesOf(head), reader) : ''} href={href?.(row)} actions={beside ? partOf(row, beside) : undefined} footer={actions?.(row)}>
            <KeyValueList items={inside.map(field => ({ label: field.label, value: partOf(row, field) }))} />
          </Card>
        </li>
      ))}
    </ul>
  ) : <Nothing data={data} empty={empty} />);
  return (
    <SmartFrame {...frame} data={data} columns={<SortMenu data={data} />}>
      {error ? <Callout tone="danger" title={error} announce actions={<Button size="sm" onClick={data.reload}>{texts.tryAgain}</Button>} />
        : <div aria-busy={busy || undefined}>{busy && !rows.length ? <Skeleton shape="record" count={4} /> : cards()}</div>}
    </SmartFrame>
  );
}
