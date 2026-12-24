/** @jsxImportSource react */
import { Button, TextInput } from '@lozema/react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { text } from './parts.tsx';

/** One line to add things by their name, one after the other. With `onLeave` it takes the focus, and Escape ends it. */
export function AddLine({ label, maxLength = 300, onAdd, onLeave }: { label: string; maxLength?: number; onAdd: (title: string) => Promise<boolean>; onLeave?: (() => void) | undefined }) {
  const [title, setTitle] = useState('');
  const [isBusy, setBusy] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { if (onLeave) box.current?.focus(); }, [onLeave]);
  const add = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || isBusy) return;
    setBusy(true);
    if (await onAdd(title.trim())) setTitle('');
    setBusy(false);
    box.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !onLeave) return;
    /* Otherwise the panel around it closes too. */
    event.preventDefault();
    event.stopPropagation();
    onLeave();
  };
  return (
    <form className="task-add" onSubmit={add}>
      <TextInput ref={box} dir="auto" maxLength={maxLength} aria-label={label} placeholder={label} value={title} onChange={setTitle} onKeyDown={onKeyDown} />
      <Button type="submit" icon="plus" busy={isBusy} disabled={!title.trim()}>{text('Add')}</Button>
    </form>
  );
}
