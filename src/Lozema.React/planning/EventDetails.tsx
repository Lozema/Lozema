/** @jsxImportSource react */
import { addDays, formatLongDate } from '@lozema/core';
import { useState, type ReactNode } from 'react';
import { Button, DatePicker, Field, Select, useReader } from '../index';
import { useDetailsWords } from './detailsWords';
import { FULL_DAY, type SchedulerRow, type Taking } from './hours';

interface EventDetailsProps {
  one: Taking;
  rows: readonly SchedulerRow[];
  /** A day moves by minutes, a week and a month by days. */
  isDay: boolean;
  span: string;
  /** Not given for what cannot be moved. */
  onMove: ((by: -1 | 1, part?: 'end') => void) | undefined;
  onRow: (row: string) => void;
  onCopy: ((day: string, row: string) => void) | undefined;
}

function CopyEvent({ one, rows, onCopy }: { one: Taking; rows: readonly SchedulerRow[]; onCopy: (day: string, row: string) => void }) {
  const words = useDetailsWords();
  const reader = useReader();
  const [day, setDay] = useState<string | null>(addDays(one.day, 1));
  const [row, setRow] = useState(one.row);
  const [said, setSaid] = useState<{ error?: string; done?: string }>({});
  const copy = () => {
    if (!day) setSaid({ error: words.noDay });
    else if (day === one.day && row === one.row) setSaid({ error: words.here });
    else {
      onCopy(day, row);
      setSaid({ done: words.done.replace('#', formatLongDate(day, reader)).replace('%', rows.find(each => each.id === row)?.text ?? '') });
    }
  };
  return (
    <section className="lz-plan-more" aria-label={words.copy}>
      <Field label={words.copyDay} error={said.error}><DatePicker value={day} onChange={setDay} /></Field>
      {rows.length > 1 ? <Field label={words.copyRow}><Select items={rows.map(each => ({ value: each.id, text: each.text }))} value={row} onChange={next => setRow(next ?? row)} /></Field> : null}
      <Button size="sm" icon="copy" onClick={copy}>{words.copy}</Button>
      {said.done ? <p aria-hidden="true">{said.done}</p> : null}
    </section>
  );
}

/** What an event says when it is pressed, and everything that pulling does, as buttons and fields. */
export function EventDetails({ one, rows, isDay, span, onMove, onRow, onCopy }: EventDetailsProps): ReactNode {
  const words = useDetailsWords();
  const reader = useReader();
  const { event } = one;
  const lastDay = addDays(one.day, Math.max(1, Math.ceil(one.to / FULL_DAY)) - 1);
  return (
    <div className="lz-plan-more">
      <p>{formatLongDate(one.day, reader)}{lastDay > one.day ? ` – ${formatLongDate(lastDay, reader)}` : ''} <bdi className="lz-num">{span}</bdi></p>
      {event.detail ? <p><bdi>{event.detail}</bdi></p> : null}
      {event.href ? <p><a href={event.href}>{words.open}</a></p> : null}
      {onMove ? (
        <>
          <fieldset>
            <legend className="lz-sr">{words.change}</legend>
            <Button size="sm" onClick={() => onMove(-1)}>{isDay ? words.sooner : words.dayEarlier}</Button>
            <Button size="sm" onClick={() => onMove(1)}>{isDay ? words.after : words.dayLater}</Button>
            {isDay ? <><Button size="sm" onClick={() => onMove(-1, 'end')}>{words.shorter}</Button><Button size="sm" onClick={() => onMove(1, 'end')}>{words.longer}</Button></> : null}
          </fieldset>
          {rows.length > 1 ? <Field label={words.moveTo}><Select items={rows.map(row => ({ value: row.id, text: row.text }))} value={one.row} onChange={row => onRow(row ?? one.row)} /></Field> : null}
        </>
      ) : null}
      {onCopy ? <CopyEvent one={one} rows={rows} onCopy={onCopy} /> : null}
    </div>
  );
}
