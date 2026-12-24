/** @jsxImportSource react */
import { Badge, Button, Callout, ConfirmDialog, RowActions, showToast, Skeleton, type MenuEntry } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { nameOf } from '../client.ts';
import { number, text as shared } from '../parts.tsx';
import type { StoredWorkflow } from './flow.ts';
import { text, words } from './settings.ts';

const WorkflowEditor = lazy(() => import('./WorkflowEditor.tsx'));
const MakeDefault = lazy(() => import('./MakeDefault.tsx'));
type Opened = { what: 'edit' | 'copy' | 'default' | 'delete'; one: StoredWorkflow } | null;
type Answer = ServiceResponse & { Workflows: StoredWorkflow[] };

/** The statuses of the company and the steps between them. */
export default function Workflows() {
  const [all, setAll] = useState<StoredWorkflow[]>();
  const [problem, setProblem] = useState<string>();
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<Opened>(null);
  useEffect(() => {
    let isWanted = true;
    ask<Answer>('Tasks/Workflow/List', {}).then(({ Workflows: found }) => { if (isWanted) { setAll(found); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);
  const done = (found: StoredWorkflow[], said = 'Saved') => { setAll(found); setOpened(null); showToast(text(said)); };
  const main = all?.find(one => one.IsDefault);
  const menu = (one: StoredWorkflow): MenuEntry[] => [
    { text: text('Edit'), icon: 'edit', onSelect: () => setOpened({ what: 'edit', one }) },
    { text: text('Copy'), icon: 'copy', onSelect: () => setOpened({ what: 'copy', one }) },
    ...(one.IsDefault ? [] : [{ text: text('MakeDefault'), icon: 'done' as const, onSelect: () => setOpened({ what: 'default', one }) }, 'separator' as const, { text: text('Delete'), icon: 'trash' as const, danger: true, onSelect: () => setOpened({ what: 'delete', one }) }]),
  ];
  return (
    <section aria-labelledby="setting-workflows" className="setting-part">
      <header className="task-panel-head">
        <h2 id="setting-workflows">{text('Workflows')}</h2>
        {/* A new one begins with the statuses of the default one, which is quicker than an empty list. */}
        {main ? <span className="task-panel-tools"><Button icon="plus" onClick={() => setOpened({ what: 'copy', one: main })}>{text('NewWorkflow')}</Button></span> : null}
      </header>
      <p className="lz-muted">{text('WorkflowsText')}</p>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {all ? <ul className="task-list setting-list">{all.map(one => {
        const rules = one.Steps.filter(step => step.Needs.length).length;
        return (
          <li key={one.WorkflowId} data-workflow={one.WorkflowId}>
            <div className="task-what">
              <span className="task-panel-head"><strong><bdi>{nameOf(one)}</bdi></strong>{one.IsDefault ? <Badge tone="info">{text('IsDefault')}</Badge> : null}</span>
              <ul className="setting-statuses" aria-label={text('Statuses')}>{one.Statuses.map(status => <li key={status.StatusId}><Badge tone={status.Tone}><bdi>{nameOf(status)}</bdi></Badge></li>)}</ul>
              <p className="lz-muted project-line">{one.OnlyListed ? text('Listed', number(one.Steps.length)) : rules ? text('FreelyWith', number(rules)) : text('Freely')} {text('Reopen')}: {words.Reopening[one.Reopen ?? 'anyone']}</p>
            </div>
            <RowActions record={nameOf(one)} items={menu(one)} />
          </li>
        );
      })}</ul> : problem ? null : <Skeleton shape="record" />}
      <Suspense>
        {opened?.what === 'edit' || opened?.what === 'copy' ? <WorkflowEditor workflow={opened.one} isCopy={opened.what === 'copy'} onSaved={done} onClose={() => setOpened(null)} /> : null}
        {opened?.what === 'default' ? <MakeDefault now={main!} next={opened.one} onSaved={done} onClose={() => setOpened(null)} /> : null}
      </Suspense>
      <ConfirmDialog open={opened?.what === 'delete'} danger title={text('DeleteWorkflow', opened ? nameOf(opened.one) : '')} confirmText={text('Delete')} onCancel={() => setOpened(null)} onConfirm={async () => done((await ask<Answer>('Tasks/Workflow/Delete', { WorkflowId: opened!.one.WorkflowId })).Workflows, 'Deleted')}>{text('DeleteWorkflowText')}</ConfirmDialog>
    </section>
  );
}
