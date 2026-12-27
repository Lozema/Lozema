import { getHTMLFromFragment, type Editor } from '@tiptap/core';

/** A part of a text that is remembered while people write on. */
export interface HeldText {
  text: string;
  /** It was marked. Otherwise it is the whole text. */
  isPart: boolean;
  /** Puts something in its place and gives back what now stands there. `null` when somebody has changed that part since: then nothing is replaced. */
  replace: (text: string) => HeldText | null;
  /** Puts something behind it. */
  after: (text: string) => HeldText | null;
}
/** A text that a tool of the page can read and write. */
export interface TextTarget {
  hold: () => HeldText | null;
  focus: () => void;
}

interface Place {
  from: number;
  to: number;
  isCut: boolean;
}
/* One that was asked about, and one that can be taken back. More are never in use. */
const MOST = 8;

/* One paragraph inside a sentence would tear the sentence apart. */
const inline = (html: string): string => {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  return body.childNodes.length === 1 && body.firstElementChild?.localName === 'p' ? body.firstElementChild.innerHTML : html;
};

/** Remembers places in the text of an editor. They move along with every change around them. */
export const holds = (editor: Editor): TextTarget => {
  const places: Place[] = [];
  const remember = (from: number, to: number, isPart: boolean): HeldText => {
    const place: Place = { from, to, isCut: false };
    places.push(place);
    if (places.length > MOST) places.shift();
    const write = (at: { from: number; to: number }, html: string): HeldText | null => {
      if (!editor.isEditable) return null;
      const rest = editor.state.doc.content.size - at.to;
      /* What is not allowed in a text is left out here, as with everything that is pasted. */
      if (!editor.chain().focus().insertContentAt(at, isPart ? inline(html) : html).run()) return null;
      const end = Math.max(at.from, editor.state.doc.content.size - rest);
      editor.commands.setTextSelection({ from: at.from, to: end });
      return remember(at.from, end, true);
    };
    return {
      text: editor.isEmpty ? '' : getHTMLFromFragment(editor.state.doc.slice(from, to).content, editor.schema),
      isPart,
      replace: html => (place.isCut ? null : write(place, html)),
      after: html => write(isPart && !place.isCut ? { from: place.to, to: place.to } : { from: editor.state.doc.content.size, to: editor.state.doc.content.size }, isPart && !place.isCut ? ` ${inline(html)}` : html),
    };
  };
  /* It ends with the editor. */
  editor.on('transaction', ({ transaction: step }) => {
    if (!step.docChanged) return;
    for (const place of places) {
      const isWhole = place.from === 0 && place.to === step.before.content.size;
      const from = isWhole ? 0 : step.mapping.map(place.from, 1);
      const to = isWhole ? step.doc.content.size : Math.max(from, step.mapping.map(place.to, -1));
      place.isCut ||= !step.doc.slice(from, to).content.eq(step.before.slice(place.from, place.to).content);
      place.from = from;
      place.to = to;
    }
  });
  return {
    hold: () => {
      const { selection, doc } = editor.state;
      return selection.empty ? remember(0, doc.content.size, false) : remember(selection.from, selection.to, true);
    },
    focus: () => void editor.commands.focus(),
  };
};
