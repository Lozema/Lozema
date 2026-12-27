/** @jsxImportSource react */
/* What a task waits for. It comes with its first use: most people only look at a plan. */
import { useLayoutEffect, useRef, useState } from 'react';
import { Button, CloseButton, Combobox, Dialog, Field, FormSection, IconButton, NumberInput, Select } from '../index';
import { circleOf, LINK_KINDS, readLink, type FullLink, type GanttLink } from './links';
import type { GanttTask } from './tasks';
import { useWords } from './linksDialogWords';

interface LinksDialogProps {
  task: GanttTask;
  tasks: readonly GanttTask[];
  onSave: (after: GanttLink[]) => void;
  onClose: () => void;
}
type Row = Omit<FullLink, 'id' | 'days'> & { key: number; id: string | null; days: number | null };

export function LinksDialog({ task, tasks, onSave, onClose }: LinksDialogProps) {
  const words = useWords();
  const body = useRef<HTMLDivElement>(null);
  const next = useRef(task.after?.length ?? 0);
  /* Where the focus goes once the change is drawn, before the next key is pressed. */
  const goal = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (goal.current) body.current?.querySelector<HTMLElement>(goal.current)?.focus();
    goal.current = null;
  });
  const known = new Map(tasks.map(one => [one.id, one.text]));
  const [first] = useState<Row[]>(() => (task.after ?? []).map(readLink).map((link, key) => ({ ...link, key })));
  const [rows, setRows] = useState<readonly Row[]>(first);
  const [isAsked, setAsked] = useState(false);
  const out = circleOf(tasks, task.id);
  const problemOf = (row: Row, index: number): string | null => (row.id === null ? words.needTask : rows.findIndex(one => one.id === row.id && one.kind === row.kind) < index ? words.twice : null);
  const change = (row: Row, part: Partial<Row>) => setRows(rows.map(one => (one.key === row.key ? { ...one, ...part } : one)));
  const add = () => {
    setRows([...rows, { key: next.current++, id: null, kind: 'endToStart', days: 0 }]);
    setAsked(false);
    goal.current = ':scope > section:last-of-type input';
  };
  const save = () => {
    setAsked(true);
    if (!rows.some((row, index) => problemOf(row, index))) onSave(rows.map(({ id, kind, days }) => ({ id: id!, kind, ...(days ? { days } : {}) })));
    else requestAnimationFrame(() => body.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  };
  return (
    <Dialog open size="lg" title={words.linksOf.replace('#', () => task.text)} dirty={rows !== first} onClose={onClose} onSubmit={save} footer={<><Button type="submit" variant="main">{words.save}</Button><CloseButton /></>}>
      <div ref={body}>
        {rows.length ? null : <p className="lz-muted">{words.noLinks}</p>}
        {rows.map((row, index) => {
          const name = row.id === null ? words.addLink : known.get(row.id) ?? row.id;
          return (
            <FormSection key={row.key} title={name} actions={(
              <IconButton icon="trash" variant="quiet" label={words.removeLink.replace('#', () => name)} onClick={() => {
                setRows(rows.filter(one => one !== row));
                goal.current = ':scope > button';
              }} />
            )}>
              <Field label={words.waitsFor} error={isAsked ? problemOf(row, index) : null}>
                <Combobox value={row.id} onChange={id => change(row, { id })} items={tasks.filter(one => one.id === row.id || !out.has(one.id)).map(one => ({ value: one.id, text: one.text }))} />
              </Field>
              <Field label={words.kind}><Select value={row.kind} onChange={kind => change(row, { kind: kind as Row['kind'] })} items={LINK_KINDS.map(kind => ({ value: kind, text: words[kind] }))} /></Field>
              <Field label={words.daysBetween} hint={index ? undefined : words.daysHint}><NumberInput value={row.days} decimals={0} onChange={days => change(row, { days })} /></Field>
            </FormSection>
          );
        })}
        <Button icon="plus" onClick={add}>{words.addLink}</Button>
      </div>
    </Dialog>
  );
}
