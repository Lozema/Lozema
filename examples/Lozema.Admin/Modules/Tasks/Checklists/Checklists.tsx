/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { announce, Badge, Button, Checkbox, ConfirmDialog, EmptyState, Icon, ProgressBar, RowActions, showToast, type MenuEntry } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ask, reader, say } from '../../Shared/page.tsx';
import { AddLine } from '../AddLine.tsx';
import { may, page, todayHere } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';
import { PartProblem } from '../partProblem.tsx';
import { Facts, number, text as shared } from '../parts.tsx';
import { refused, usePart } from '../usePart.ts';
import type { Checklist, CheckItem, Lists } from './client.ts';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskChecklists.${key}`), ...values);
const ItemDialog = lazy(() => import('./ItemDialog.tsx'));
const NameDialog = lazy(() => import('./NameDialog.tsx'));
const ReadyLists = lazy(() => import('./ReadyLists.tsx'));

type Asked = { what: 'ready' } | { what: 'name' | 'remove'; list: Checklist | null } | { what: 'item'; item: CheckItem } | null;
const wishOf = ({ Title, IsRequired, AssigneeId, DueDate }: CheckItem) => ({ Title, IsRequired, AssigneeId, DueDate });

/** What has to be looked at before the task is complete. Everything here is stored at once. */
export default function Checklists({ task: { Entity: { TaskId, Version } }, reload }: PartProps) {
  const { found, setFound, problem, load, act } = usePart<Lists>('Tasks/Checklist/Of', TaskId, Version, reload);
  const [asked, setAsked] = useState<Asked>(null);
  const box = useRef<HTMLDivElement>(null);
  const focusOn = useRef<number>(undefined);
  /* A row that went to another place would lose the keys. */
  useEffect(() => {
    if (focusOn.current === undefined) return;
    box.current?.querySelector<HTMLElement>(`[data-item="${focusOn.current}"] input`)?.focus();
    focusOn.current = undefined;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- the row is there once the new answer is drawn
  }, [found]);
  if (!found) return <PartProblem problem={problem} onAgain={load} />;
  const { Checklists: lists, MayEdit: mayEdit } = found;
  const today = todayHere();

  const tick = async (item: CheckItem, isDone: boolean) => {
    /* At once in the list. When the server refuses, the list comes anew. */
    setFound({ ...found, Checklists: lists.map(list => ({ ...list, Items: list.Items.map(one => (one === item ? { ...one, DoneDate: isDone ? new Date().toISOString() : undefined } : one)) })) });
    await act('Tasks/Checklist/Tick', { ItemId: item.ItemId, IsDone: isDone });
  };
  const move = async (item: CheckItem, by: -1 | 1) => {
    const { Items: items, ChecklistId } = lists.find(list => list.ChecklistId === item.ChecklistId)!;
    const at = items.indexOf(item) + by;
    if (at < 0 || at >= items.length) return;
    const others = items.filter(one => one !== item);
    focusOn.current = item.ItemId;
    if (await act('Tasks/Checklist/MoveItem', { ItemId: item.ItemId, ChecklistId, AfterId: others[at - 1]?.ItemId })) announce(shared('Moved', item.Title, number(at + 1), number(items.length)));
  };
  const remove = async (item: CheckItem, after: CheckItem | undefined) => {
    if (!(await act('Tasks/Checklist/RemoveItem', { ItemId: item.ItemId }))) return;
    const undo = async () => {
      try {
        const { Id } = await ask<ServiceResponse & { Id: number }>('Tasks/Checklist/AddItem', { ChecklistId: item.ChecklistId, RequestId: crypto.randomUUID(), Item: wishOf(item) });
        if (item.DoneDate) await ask('Tasks/Checklist/Tick', { ItemId: Id, IsDone: true });
        await ask('Tasks/Checklist/MoveItem', { ItemId: Id, ChecklistId: item.ChecklistId, AfterId: after?.ItemId });
      } catch (error) {
        refused(error);
      }
      load();
      reload();
    };
    showToast(text('ItemRemoved', item.Title), { action: { text: shared('Undo'), run: undo } });
  };

  const row = (list: Checklist, item: CheckItem, at: number) => {
    const { Items: items } = list;
    const isDone = Boolean(item.DoneDate);
    const day = item.DueDate?.slice(0, 10);
    const isLate = !isDone && day !== undefined && day < today;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!mayEdit || !event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
      event.preventDefault();
      void move(item, event.key === 'ArrowUp' ? -1 : 1);
    };
    const menu: MenuEntry[] = [
      { text: text('Edit'), icon: 'edit', onSelect: () => setAsked({ what: 'item', item }) },
      { text: shared('Up'), icon: 'up', shortcut: 'Alt ↑', disabled: at === 0, onSelect: () => move(item, -1) },
      { text: shared('Down'), icon: 'down', shortcut: 'Alt ↓', disabled: at === items.length - 1, onSelect: () => move(item, 1) },
      ...lists.filter(one => one !== list).map(one => ({ text: text('MoveTo', one.Name), onSelect: () => { focusOn.current = item.ItemId; return act('Tasks/Checklist/MoveItem', { ItemId: item.ItemId, ChecklistId: one.ChecklistId, AfterId: one.Items.at(-1)?.ItemId }); } })),
      'separator',
      { text: text('Remove'), icon: 'trash', danger: true, onSelect: () => remove(item, items[at - 1]) },
    ];
    return (
      <li key={item.ItemId} className="task-check" data-item={item.ItemId} data-done={isDone || undefined}>
        <div className="task-what">
          {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the keys belong to the box inside */}
          <span onKeyDown={onKeyDown}><Checkbox label={<bdi>{item.Title}</bdi>} checked={isDone} disabled={!mayEdit && item.AssigneeId !== page.Me} aria-keyshortcuts={mayEdit ? 'Alt+ArrowUp Alt+ArrowDown' : undefined} onChange={isOn => tick(item, isOn)} /></span>
          <Facts>
            {item.IsRequired ? <Badge tone={isDone ? 'neutral' : 'warning'}>{text('Required')}</Badge> : null}
            {item.AssigneeName ? <bdi>{item.AssigneeName}</bdi> : null}
            {day ? <span className={isLate ? 'task-due task-late' : 'task-due'}><Icon name={isLate ? 'alert' : 'calendar'} /><span className="lz-sr">{isLate ? shared('Overdue') : text('Due')}: </span><time dateTime={day}><bdi className="lz-num" dir="ltr">{formatDate(day, reader)}</bdi></time></span> : null}
            {item.DoneBy ? <span>{text('DoneBy', item.DoneBy)}</span> : null}
          </Facts>
        </div>
        {mayEdit ? <RowActions record={item.Title} items={menu} /> : null}
      </li>
    );
  };
  const keep = async (list: Checklist) => {
    await act('Tasks/Checklist/SaveTemplate', { RequestId: crypto.randomUUID(), Entity: { Name: list.Name, Items: list.Items.map(({ Title, IsRequired }) => ({ Title, IsRequired })) } }, text('Kept', list.Name));
  };
  return (
    <div className="task-part" ref={box}>
      {problem ? <PartProblem problem={problem} onAgain={load} /> : null}
      {lists.length ? null : <EmptyState kind="noData" level={3} title={text('Nothing')} text={text(mayEdit ? 'NothingText' : 'NothingToSee')} />}
      {lists.map(list => (
        <section key={list.ChecklistId} className="task-checklist" aria-labelledby={`checklist-${list.ChecklistId}`}>
          <header>
            <h3 id={`checklist-${list.ChecklistId}`} className="task-label"><bdi>{list.Name}</bdi></h3>
            {mayEdit ? <RowActions record={list.Name} items={[
              { text: text('Rename'), icon: 'edit', onSelect: () => setAsked({ what: 'name', list }) },
              ...(may('Create') && list.Items.length ? [{ text: text('Keep'), icon: 'copy' as const, onSelect: () => keep(list) }] : []),
              'separator',
              { text: text('RemoveList'), icon: 'trash', danger: true, onSelect: () => setAsked({ what: 'remove', list }) },
            ]} /> : null}
          </header>
          {list.Items.length ? <><ProgressBar label={text('DoneOf', number(list.Items.filter(item => item.DoneDate).length), number(list.Items.length))} value={list.Items.filter(item => item.DoneDate).length} max={list.Items.length} />
            <ul className="task-checks">{list.Items.map((item, at) => row(list, item, at))}</ul></> : null}
          {mayEdit ? <AddLine label={text('AddItem', list.Name)} onAdd={title => act('Tasks/Checklist/AddItem', { ChecklistId: list.ChecklistId, RequestId: crypto.randomUUID(), Item: { Title: title } })} /> : null}
        </section>
      ))}
      {mayEdit ? <div className="task-buttons"><Button icon="plus" onClick={() => setAsked({ what: 'name', list: null })}>{text('NewList')}</Button><Button onClick={() => setAsked({ what: 'ready' })}>{text('Ready')}</Button></div> : null}
      <Suspense>
        {asked?.what === 'name' ? <NameDialog list={asked.list} onClose={() => setAsked(null)} onSave={async name => {
          const { list } = asked;
          setAsked(null);
          await (list ? act('Tasks/Checklist/Rename', { ChecklistId: list.ChecklistId, Name: name, Version: list.Version }) : act('Tasks/Checklist/Add', { TaskId, Name: name, RequestId: crypto.randomUUID() }));
        }} /> : null}
        {asked?.what === 'item' ? <ItemDialog item={asked.item} onClose={() => setAsked(null)} onSaved={() => { setAsked(null); load(); }} /> : null}
        {asked?.what === 'ready' ? <ReadyLists onClose={() => setAsked(null)} onUse={async ready => {
          setAsked(null);
          await act('Tasks/Checklist/UseTemplate', { TemplateId: ready.TemplateId, TaskId, RequestId: crypto.randomUUID() }, text('Used', ready.Name));
        }} /> : null}
      </Suspense>
      {asked?.what === 'remove' ? <ConfirmDialog open danger title={text('RemoveOne', asked.list!.Name)} confirmText={text('RemoveList')} onCancel={() => setAsked(null)} onConfirm={async () => { const { list } = asked; setAsked(null); await act('Tasks/Checklist/Remove', { ChecklistId: list!.ChecklistId }); }}>{text('RemoveMeaning')}</ConfirmDialog> : null}
    </div>
  );
}
