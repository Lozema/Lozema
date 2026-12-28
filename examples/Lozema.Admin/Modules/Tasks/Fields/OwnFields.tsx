/** @jsxImportSource react */
import { Badge, Button, Callout, ConfirmDialog, EmptyState, IconButton, RowActions, showToast, Skeleton } from '@lozema/react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { nameOf } from '../client.ts';
import { Facts, number, text as shared } from '../parts.tsx';
import { stepped } from '../Projects/form.ts';
import { text, type FieldKind, type FieldsAnswer, type OwnField } from './ownFields.ts';

const FieldEditor = lazy(() => import('./FieldEditor.tsx'));

/** The own fields of the company, or of one project, in their order. */
export default function OwnFields({ projectId, kinds, hint }: { projectId?: number; kinds: Record<FieldKind, string>; hint?: string }) {
  const [fields, setFields] = useState<OwnField[]>();
  const [problem, setProblem] = useState<string>();
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<{ what: 'edit' | 'delete'; one: OwnField } | 'new' | null>(null);
  useEffect(() => {
    let isWanted = true;
    ask<FieldsAnswer>('Tasks/Field/List', { WithInactive: true }).then(answer => { if (isWanted) { setFields(answer.Fields); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);
  const own = fields?.filter(one => one.ProjectId === projectId);
  const done = (answer: FieldsAnswer, said: string) => { setFields(answer.Fields); setOpened(null); showToast(text(said)); };
  const move = async (at: number, by: 1 | -1) => {
    try {
      setFields((await ask<FieldsAnswer>('Tasks/Field/Sort', { ...(projectId ? { ProjectId: projectId } : {}), FieldIds: stepped(own!, at, by).map(one => one.FieldId) })).Fields);
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  const add = <Button icon="plus" onClick={() => setOpened('new')}>{text('New')}</Button>;
  return (
    <section aria-labelledby="own-fields" className="setting-part">
      <header className="task-panel-head"><h2 id="own-fields">{text('Title')}</h2>{own?.length ? <span className="task-panel-tools">{add}</span> : null}</header>
      {hint ? <p className="lz-muted">{hint}</p> : null}
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {own ? own.length ? <ol className="task-list setting-list">{own.map((one, at) => (
        <li key={one.FieldId} data-field={one.FieldId}>
          <div className="task-what">
            <span className="task-panel-head"><strong><bdi>{nameOf(one)}</bdi></strong>{one.IsActive ? null : <Badge>{text('Off')}</Badge>}</span>
            <Facts><span>{kinds[one.Kind]}</span>{one.Kind === 'choice' ? <span>{text('ChoicesOf', number(one.Choices.length))}</span> : null}</Facts>
          </div>
          <span className="host-line">
            <IconButton size="sm" variant="quiet" icon="up" label={text('UpOne', nameOf(one))} disabled={at === 0} onClick={() => move(at, -1)} />
            <IconButton size="sm" variant="quiet" icon="down" label={text('DownOne', nameOf(one))} disabled={at === own.length - 1} onClick={() => move(at, 1)} />
            <RowActions record={nameOf(one)} items={[{ text: text('Edit'), icon: 'edit', onSelect: () => setOpened({ what: 'edit', one }) }, 'separator', { text: text('Delete'), icon: 'trash', danger: true, onSelect: () => setOpened({ what: 'delete', one }) }]} />
          </span>
        </li>
      ))}</ol> : <EmptyState kind="noData" level={3} title={text('None')} text={text('NoneText')} action={add} /> : problem ? null : <Skeleton shape="record" />}
      <Suspense>{opened === 'new' || opened?.what === 'edit' ? <FieldEditor projectId={projectId} one={opened === 'new' ? null : opened.one} kinds={kinds} onSaved={answer => done(answer, 'Saved')} onClose={() => setOpened(null)} /> : null}</Suspense>
      <ConfirmDialog open={opened !== null && opened !== 'new' && opened.what === 'delete'} danger title={text('DeleteOne', opened && opened !== 'new' ? nameOf(opened.one) : '')} confirmText={text('Delete')} onCancel={() => setOpened(null)} onConfirm={async () => done(await ask<FieldsAnswer>('Tasks/Field/Delete', { FieldId: (opened as { one: OwnField }).one.FieldId }), 'Deleted')}>{text('DeleteText')}</ConfirmDialog>
    </section>
  );
}
