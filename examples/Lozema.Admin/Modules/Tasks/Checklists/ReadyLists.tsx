/** @jsxImportSource react */
import { Badge, Button, CloseButton, ConfirmDialog, Dialog, EmptyState, RowActions, type MenuEntry } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { PartProblem } from '../partProblem.tsx';
import { Facts, number } from '../parts.tsx';
import { refused } from '../usePart.ts';
import type { ReadyList } from './client.ts';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskChecklists.${key}`), ...values);

/** The saved lists: one's own and those for everybody. A task gets a copy. */
export default function ReadyLists({ onUse, onClose }: { onUse: (list: ReadyList) => void; onClose: () => void }) {
  const [found, setFound] = useState<{ Templates: ReadyList[]; MayShare: boolean }>();
  const [problem, setProblem] = useState<string>();
  const [removing, setRemoving] = useState<ReadyList | null>(null);
  const load = useCallback(() => {
    ask<ServiceResponse & { Templates: ReadyList[]; MayShare: boolean }>('Tasks/Checklist/Templates', {}).then(answer => { setFound(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message));
  }, []);
  useEffect(load, [load]);
  const act = async (service: string, request: object) => {
    try {
      await ask(`Tasks/Checklist/${service}`, request);
    } catch (error) {
      refused(error);
    }
    load();
  };
  const menu = (list: ReadyList): MenuEntry[] => [
    ...(found?.MayShare ? [{ text: text(list.IsShared ? 'Unshare' : 'Share'), icon: 'users' as const, onSelect: () => act('SaveTemplate', { TemplateId: list.TemplateId, Version: list.Version, Entity: { Name: list.Name, IsShared: !list.IsShared, Items: list.Items } }) }] : []),
    { text: text('Remove'), icon: 'trash', danger: true, onSelect: () => setRemoving(list) },
  ];
  return (
    <Dialog open title={text('Ready')} onClose={onClose} footer={<CloseButton />}>
      {!found ? <PartProblem problem={problem} onAgain={load} /> : found.Templates.length ? <>
        <p className="task-about">{text('ReadyText')}</p>
        <ul className="task-records">
          {found.Templates.map(list => (
            <li key={list.TemplateId}>
              <div><strong><bdi>{list.Name}</bdi></strong><Facts><span>{text('Items', number(list.Items.length))}</span>{list.IsShared ? <Badge>{text('Shared')}</Badge> : null}</Facts></div>
              <Button size="sm" aria-label={text('UseOne', list.Name)} onClick={() => onUse(list)}>{text('Use')}</Button>
              {list.MayChange ? <RowActions record={list.Name} items={menu(list)} /> : null}
            </li>
          ))}
        </ul>
      </> : <EmptyState kind="noData" level={3} title={text('NoReady')} text={text('NoReadyText')} />}
      {removing ? <ConfirmDialog open danger title={text('RemoveReady', removing.Name)} confirmText={text('Remove')} onCancel={() => setRemoving(null)} onConfirm={async () => { setRemoving(null); await act('RemoveTemplate', { TemplateId: removing.TemplateId }); }}>{text('RemoveReadyMeaning')}</ConfirmDialog> : null}
    </Dialog>
  );
}
