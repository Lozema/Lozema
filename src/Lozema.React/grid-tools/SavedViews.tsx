/** @jsxImportSource react */
import { normalize } from '@lozema/core';
import { useState } from 'react';
import { announce, Button, Callout, Checkbox, CloseButton, ConfirmDialog, Dialog, Field, MenuButton, TextInput, useTexts, type MenuEntry } from '../index';
import { useIsWide } from '../shared/useIsWide';
import { fill, useWords } from './words';

export interface SavedView {
  id: string;
  name: string;
  /** Everyone who opens this list sees it. */
  shared?: boolean | undefined;
  /** This person may not change, rename or delete it. The server checks this again. */
  readOnly?: boolean | undefined;
}
export interface SavedViewsProps {
  views: readonly SavedView[];
  /** The view that is open, or `null` for the standard one. */
  current: string | null;
  /** The view this list opens with, or `null` for the standard one. */
  first?: string | null | undefined;
  /** The columns, the order or the filters are no longer as the open view has them. */
  changed: boolean;
  /** Opens a view, `null` for the standard one. The open one is opened again to undo changes. */
  onOpen: (id: string | null) => void;
  /** Saves the list as it is now under a new name, and opens it. An error with a message is shown. */
  onCreate: (view: { name: string; shared: boolean }) => Promise<unknown>;
  /** Saves the list as it is now in the open view. */
  onSave: (id: string) => Promise<unknown>;
  onRename: (id: string, view: { name: string; shared: boolean }) => Promise<unknown>;
  onRemove: (id: string) => Promise<unknown>;
  /** Lets the list open with this view. Without it the choice is not offered. */
  onFirst?: ((id: string | null) => Promise<unknown>) | undefined;
  /** This person may share views. */
  canShare?: boolean | undefined;
}

function NameDialog({ title, start, taken, canShare, onSave, onClose }: { title: string; start: { name: string; shared: boolean }; taken: readonly string[]; canShare: boolean; onSave: (view: { name: string; shared: boolean }) => Promise<unknown>; onClose: () => void }) {
  const words = useWords();
  const texts = useTexts();
  const [name, setName] = useState(start.name);
  const [isShared, setShared] = useState(start.shared);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    if (isBusy) return;
    const wanted = name.trim();
    const problem = !wanted ? words.needName : taken.some(other => normalize(other) === normalize(wanted)) ? words.sameName : null;
    setError(problem);
    if (problem) return;
    setBusy(true);
    setFailed(null);
    try {
      await onSave({ name: wanted, shared: isShared });
      announce(words.saved);
      onClose();
    } catch (reason) {
      setFailed(reason instanceof Error && reason.message ? reason.message : texts.notSaved);
      setBusy(false);
    }
  };
  return (
    <Dialog open size="sm" title={title} dirty={name !== start.name || isShared !== start.shared} onClose={onClose} onSubmit={() => void save()} footer={<><Button type="submit" variant="main" busy={isBusy}>{texts.save}</Button><CloseButton /></>}>
      <div className="lz-column-filter">
        {failed ? <Callout tone="danger" title={failed} announce /> : null}
        <Field label={words.name} hint={words.nameHint} error={error} required><TextInput value={name} maxLength={80} onChange={next => {
          setName(next);
          setError(null);
        }} /></Field>
        {canShare ? <Checkbox label={words.share} checked={isShared} onChange={setShared} /> : null}
      </div>
    </Dialog>
  );
}

/** Named sets of columns, order and filters of one list. The page keeps what is in them. */
export function SavedViews({ views, current, first = null, changed, onOpen, onCreate, onSave, onRename, onRemove, onFirst, canShare = false }: SavedViewsProps) {
  const words = useWords();
  const texts = useTexts();
  const isWide = useIsWide();
  const [asked, setAsked] = useState<'new' | 'rename' | 'remove' | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const open = views.find(view => view.id === current);
  const canChange = open !== undefined && !open.readOnly;
  const name = open?.name ?? words.standard;
  const shown = `${name}${changed ? ` (${words.changed})` : ''}`;
  const label = `${words.views}: ${shown}`;
  const run = async (work: Promise<unknown>) => {
    setFailed(null);
    try {
      await work;
      announce(words.saved);
    } catch (reason) {
      setFailed(reason instanceof Error && reason.message ? reason.message : texts.notSaved);
    }
  };
  const choice = (id: string | null, text: string): MenuEntry => ({ text, checked: id === (open?.id ?? null), choice: 'one', onSelect: () => onOpen(id) });
  const group = (title: string, list: readonly SavedView[]): MenuEntry[] => (list.length ? [{ title }, ...list.map(view => choice(view.id, view.name))] : []);
  const items: MenuEntry[] = [
    choice(null, words.standard),
    ...group(words.mine, views.filter(view => !view.shared)),
    ...group(words.shared, views.filter(view => view.shared)),
    'separator',
    ...(changed && canChange ? [{ text: words.saveChanges, onSelect: () => void run(onSave(open.id)) }] : []),
    ...(changed ? [{ text: words.undo, onSelect: () => onOpen(open?.id ?? null) }] : []),
    { text: words.saveNew, onSelect: () => setAsked('new') },
    ...(onFirst ? [(open?.id ?? null) === first ? { text: words.isDefault, disabled: true } : { text: words.makeDefault, onSelect: () => void run(onFirst(open?.id ?? null)) }] : []),
    ...(canChange ? [{ text: words.rename, onSelect: () => setAsked('rename') }, { text: words.remove, danger: true, onSelect: () => setAsked('remove') }] : []),
  ];
  const taken = views.filter(view => asked === 'new' || view.id !== current).map(view => view.name);
  return (
    <>
      <MenuButton icon="cards" className="lz-views" label={isWide ? label : shown} aria-label={isWide ? undefined : label} items={items} />
      {failed ? <Callout tone="danger" title={failed} announce /> : null}
      {asked === 'new' ? <NameDialog title={words.saveNew} start={{ name: '', shared: false }} taken={taken} canShare={canShare} onSave={onCreate} onClose={() => setAsked(null)} /> : null}
      {asked === 'rename' && open ? <NameDialog title={words.rename} start={{ name: open.name, shared: open.shared ?? false }} taken={taken} canShare={canShare} onSave={view => onRename(open.id, view)} onClose={() => setAsked(null)} /> : null}
      <ConfirmDialog open={asked === 'remove' && open !== undefined} danger title={fill(words.removeAsk, name)} confirmText={words.remove} onCancel={() => setAsked(null)} onConfirm={async () => {
        if (open) await onRemove(open.id);
        setAsked(null);
        announce(words.removed);
      }}>{open?.shared ? words.removeShared : words.removeText}</ConfirmDialog>
    </>
  );
}
