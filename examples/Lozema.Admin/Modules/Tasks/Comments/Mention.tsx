/** @jsxImportSource react */
import { search } from '@lozema/core';
import { lzOptionList as OptionList, type ComboItem } from '@lozema/react';
import type { TextHelperProps } from '@lozema/react/rich-text';
import { useEffect, useEffectEvent, useId, useLayoutEffect, useReducer, useState } from 'react';

export interface MentionProps extends TextHelperProps {
  /** The name of the list, such as "People". */
  label: string;
  /** Who can be named after an @. */
  people: readonly ComboItem[];
  /** The text keeps only the name, so the page remembers whom it means. */
  onMention: (person: ComboItem) => void;
}

/** So many names are offered. Another letter finds the others. */
const MOST = 8;
/* Two words at most: a name often has a space, and a sentence after an address has more. */
const TYPED = /(?:^|[\s(])@([^\s@]*(?: [^\s@]+)?)$/;

/** Offers names while somebody types one after an @. The focus stays in the text. */
export function Mention({ editor, anchor, onNames, label, people, onMention }: MentionProps) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [offered, setOffered] = useState<string>();
  /* Where the @ stands whose list was closed. */
  const [closed, setClosed] = useState<number | null>(null);
  const [, redraw] = useReducer((count: number) => count + 1, 0);

  const selection = editor.isFocused ? editor.state.selection : null;
  const typed = selection?.empty ? TYPED.exec(selection.$from.parent.textBetween(0, selection.$from.parentOffset, undefined, '\uFFFC'))?.[1] : undefined;
  const start = typed === undefined ? null : selection!.from - typed.length - 1;
  const query = typed?.trim() ?? '';
  const isOpen = start !== null && start !== closed;
  const hits = !isOpen ? [] : (query ? search(people.map(person => ({ person, title: person.text })), query).map(({ person }) => person) : people).slice(0, MOST);
  if (query !== offered) {
    setOffered(query);
    setActive(0);
  }
  if (start === null && closed !== null) setClosed(null);
  const current = Math.min(active, hits.length - 1);
  const choose = (person: ComboItem) => {
    editor.chain().focus().insertContentAt({ from: start!, to: selection!.from }, { type: 'text', text: `@${person.text} ` }).run();
    onMention(person);
  };

  /* The text draws this again with every change in it, but not when somebody enters or leaves it. */
  useEffect(() => {
    editor.on('focus', redraw).on('blur', redraw);
    return () => void editor.off('focus', redraw).off('blur', redraw);
  }, [editor]);
  const name = useEffectEvent(onNames);
  useLayoutEffect(() => name(current < 0 ? {} : { 'aria-autocomplete': 'list', 'aria-controls': id, 'aria-activedescendant': `${id}-${current}` }), [id, current]);
  /* Takes the keys that belong to the list before the text sees them. */
  const pressed = useEffectEvent((event: KeyboardEvent) => {
    if (!hits.length || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { key } = event;
    if (key === 'ArrowDown') setActive((current + 1) % hits.length);
    else if (key === 'ArrowUp') setActive((current + hits.length - 1) % hits.length);
    else if (key === 'Enter' || key === 'Tab') choose(hits[current]!);
    else if (key === 'Escape') setClosed(start);
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  useEffect(() => {
    const box = anchor.current;
    const keys = (event: KeyboardEvent) => pressed(event);
    box?.addEventListener('keydown', keys, true);
    return () => box?.removeEventListener('keydown', keys, true);
  }, [anchor]);

  if (!hits.length) return null;
  return (
    <>
      <span id={`${id}-name`} hidden>{label}</span>
      <OptionList id={id} label={`${id}-name`} hits={hits} query={query} active={current} chosen={[]} multiple={false} message={null} anchor={anchor} onActive={setActive} onChoose={choose} onClose={() => setClosed(start)} />
    </>
  );
}
