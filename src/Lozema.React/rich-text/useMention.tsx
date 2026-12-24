/** @jsxImportSource react */
import { search } from '@lozema/core';
import type { Editor } from '@tiptap/core';
import { useId, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { lzOptionList as OptionList, type ComboItem } from '../index';

export interface RichTextMention {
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

interface Offer {
  attributes: Record<string, string>;
  list: ReactNode;
  /** Takes the keys that belong to the list before the text sees them. */
  onKeyDownCapture: (event: KeyboardEvent) => void;
}

/** Offers names while somebody types one after an @. The focus stays in the text. */
export function useMention(editor: Editor | null, mention: RichTextMention | undefined, anchor: RefObject<HTMLElement | null>): Offer {
  const id = useId();
  const [active, setActive] = useState(0);
  const [offered, setOffered] = useState<string>();
  /* Where the @ stands whose list was closed. */
  const [closed, setClosed] = useState<number | null>(null);

  const selection = mention && editor?.isEditable && editor.isFocused ? editor.state.selection : null;
  const typed = selection?.empty ? TYPED.exec(selection.$from.parent.textBetween(0, selection.$from.parentOffset, undefined, '\uFFFC'))?.[1] : undefined;
  const start = typed === undefined ? null : selection!.from - typed.length - 1;
  const query = typed?.trim() ?? '';
  const isOpen = start !== null && start !== closed;
  const hits = !isOpen ? [] : (query ? search(mention!.people.map(person => ({ person, title: person.text })), query).map(({ person }) => person) : mention!.people).slice(0, MOST);
  if (query !== offered) {
    setOffered(query);
    setActive(0);
  }
  if (start === null && closed !== null) setClosed(null);
  if (!hits.length) return { attributes: {}, list: null, onKeyDownCapture: () => { /* The keys belong to the text. */ } };

  const current = Math.min(active, hits.length - 1);
  const choose = (person: ComboItem) => {
    editor!.chain().focus().insertContentAt({ from: start!, to: selection!.from }, { type: 'text', text: `@${person.text} ` }).run();
    mention!.onMention(person);
  };
  return {
    attributes: { 'aria-autocomplete': 'list', 'aria-controls': id, 'aria-activedescendant': `${id}-${current}` },
    list: <OptionList id={id} label={undefined} name={mention!.label} hits={hits} query={query} active={current} chosen={[]} multiple={false} message={null} anchor={anchor} onActive={setActive} onChoose={choose} onClose={() => setClosed(start)} />,
    onKeyDownCapture: event => {
      if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const { key } = event;
      if (key === 'ArrowDown') setActive((current + 1) % hits.length);
      else if (key === 'ArrowUp') setActive((current + hits.length - 1) % hits.length);
      else if (key === 'Enter' || key === 'Tab') choose(hits[current]!);
      else if (key === 'Escape') setClosed(start);
      else return;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
