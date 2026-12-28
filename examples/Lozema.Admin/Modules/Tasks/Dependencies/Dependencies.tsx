/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Badge, Button, Callout, CloseButton, Dialog, Field, Icon, NumberInput, RadioGroup, RowActions } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useState } from 'react';
import { reader, say } from '../../Shared/page.tsx';
import type { Tone } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';
import { PartProblem } from '../partProblem.tsx';
import { Facts, number, TaskNumber, text as shared } from '../parts.tsx';
import { taskLink, usePart } from '../usePart.ts';

export type LinkKind = 'fs' | 'ss' | 'ff' | 'sf';
/** DependencyLine of the server. What the reader does not see has only its kind. */
interface Line { DependencyId?: number; Kind: LinkKind; LagDays: number; IsHidden: boolean; IsOpen: boolean; TaskId?: number; Title?: string; StatusName?: string; StatusTone?: Tone; StartDate?: string; DueDate?: string }
interface Links extends ServiceResponse { Before: Line[]; After: Line[]; MayEdit: boolean }

const TaskPicker = lazy(() => import('../TaskPicker.tsx'));
const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskDependencies.${key}`), ...values);
const KINDS = { fs: 'Fs', ss: 'Ss', ff: 'Ff', sf: 'Sf' } as const satisfies Record<LinkKind, string>;
const MOST = 365;

function LinkDialog({ line, first, second, onSave, onClose }: { line: Line; first: string; second: string; onSave: (kind: LinkKind, lag: number) => void; onClose: () => void }) {
  const [kind, setKind] = useState(line.Kind);
  const [lag, setLag] = useState<number | null>(line.LagDays);
  const [isBad, setBad] = useState(false);
  const [problem, setProblem] = useState<string>();
  const save = () => (isBad ? setProblem(text('BadLag', number(-MOST), number(MOST))) : onSave(kind, lag ?? 0));
  return (
    <Dialog open size="sm" title={text('Change')} dirty={kind !== line.Kind || lag !== line.LagDays} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{shared('Save')}</Button></>}>
      <div className="task-form">
        <p className="task-about">{text('FirstThen', first, second)}</p>
        <Field group label={text('Kind')}><RadioGroup<LinkKind> value={kind} onChange={setKind} items={(Object.keys(KINDS) as LinkKind[]).map(value => ({ value, text: text(KINDS[value]) }))} /></Field>
        <Field label={text('Lag')} hint={text('LagHint')} error={problem}><NumberInput min={-MOST} max={MOST} decimals={0} steps value={lag} onChange={(value, wrong) => { setLag(value); setBad(Boolean(wrong)); setProblem(undefined); }} /></Field>
      </div>
    </Dialog>
  );
}

/** What the task waits for, and what waits for it. The dates of no task change here: the timeline shows first what would move. */
export default function Dependencies({ task: { Entity: { TaskId, Version, Title: title } }, reload }: PartProps) {
  const { found, problem, load, act } = usePart<Links>('Tasks/Dependency/Of', TaskId, Version, reload);
  const [choosing, setChoosing] = useState<'Before' | 'After' | null>(null);
  const [changing, setChanging] = useState<{ line: Line; isBefore: boolean } | null>(null);
  if (!found) return <PartProblem problem={problem} onAgain={load} />;
  const { Before: before, After: after, MayEdit: mayEdit } = found;
  /* Only these keep it from starting. */
  const open = before.filter(line => line.IsOpen && (line.Kind === 'fs')).length;
  const there = new Set([...before, ...after].map(line => line.TaskId));

  const row = (line: Line, isBefore: boolean, at: number) => {
    const name = line.Title ?? text('Hidden');
    const [start, due] = [line.StartDate, line.DueDate].map(day => day && formatDate(day.slice(0, 10), reader));
    return (
      <li key={line.DependencyId ?? `hidden-${at}`}>
        <Icon name={line.IsHidden ? 'lock' : line.IsOpen ? 'clock' : 'done'} />
        <div>
          {line.TaskId ? <a href={taskLink(line.TaskId)}><bdi>{name}</bdi></a> : <span>{name}</span>}
          <Facts>
            {line.TaskId ? <TaskNumber id={line.TaskId} /> : null}
            <span>{text(KINDS[line.Kind])}</span>
            {line.LagDays ? <span>{text(line.LagDays > 0 ? 'Later' : 'Earlier', number(Math.abs(line.LagDays)))}</span> : null}
            {start ?? due ? <span><bdi className="lz-num" dir="ltr">{[start, due].filter(Boolean).join(' – ')}</bdi></span> : null}
          </Facts>
        </div>
        {line.StatusName ? <Badge tone={line.StatusTone}>{line.StatusName}</Badge> : line.IsOpen ? null : <Badge tone="success">{text('Done')}</Badge>}
        {mayEdit && line.DependencyId ? <RowActions record={name} items={[
          { text: text('Change'), icon: 'edit', onSelect: () => setChanging({ line, isBefore }) },
          { text: text('Remove'), icon: 'trash', danger: true, onSelect: () => act('Tasks/Dependency/Remove', { DependencyId: line.DependencyId }, text('Removed')) },
        ]} /> : null}
      </li>
    );
  };
  const list = (lines: Line[], isBefore: boolean) => {
    const key = isBefore ? 'Before' : 'After';
    return (
      <section className="task-checklist" aria-labelledby={`links-${key}`}>
        <h3 id={`links-${key}`} className="task-label">{text(key)}</h3>
        {lines.length ? <ul className="task-records">{lines.map((line, at) => row(line, isBefore, at))}</ul> : <p className="lz-soft">{text(`Nothing${key}`)}</p>}
        {mayEdit ? <div><Button size="sm" icon="plus" onClick={() => setChoosing(key)}>{text(`Add${key}`)}</Button></div> : null}
      </section>
    );
  };
  return (
    <div className="task-part">
      {problem ? <PartProblem problem={problem} onAgain={load} /> : null}
      {open ? <Callout tone="warning" title={text('Waits')}>{text('WaitsText', number(open))}</Callout> : null}
      {list(before, true)}
      {list(after, false)}
      {choosing ? <Suspense><TaskPicker multiple={false} title={text(`Add${choosing}`)} onClose={() => setChoosing(null)}
        blocked={one => (one.TaskId === TaskId ? text('IsThis') : there.has(one.TaskId) ? text('IsHere') : choosing === 'After' && one.MayEdit === false ? text('MayNot') : undefined)}
        onChoose={async ([one]) => {
          setChoosing(null);
          if (one) await act('Tasks/Dependency/Add', choosing === 'Before' ? { TaskId, BeforeId: one.TaskId, Kind: 'fs' } : { TaskId: one.TaskId, BeforeId: TaskId, Kind: 'fs' });
        }} /></Suspense> : null}
      {changing ? <LinkDialog line={changing.line} first={changing.isBefore ? (changing.line.Title ?? text('Hidden')) : title} second={changing.isBefore ? title : (changing.line.Title ?? text('Hidden'))} onClose={() => setChanging(null)}
        onSave={async (Kind, LagDays) => { setChanging(null); await act('Tasks/Dependency/Change', { DependencyId: changing.line.DependencyId, Kind, LagDays }); }} /> : null}
    </div>
  );
}
