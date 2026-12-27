/** A part of a text that is remembered while people write on. `RichTextEditor` gives the same through its `target`. */
export interface HeldText {
  text: string;
  /** It was marked. Otherwise it is the whole text. */
  isPart: boolean;
  /** Puts something in its place and gives back what now stands there. `null` when somebody has changed that part since: then nothing is replaced. */
  replace: (text: string) => HeldText | null;
  /** Puts something behind it. */
  after: (text: string) => HeldText | null;
}
export interface TextTarget {
  hold: () => HeldText | null;
  focus: () => void;
}
interface Place {
  from: number;
  to: number;
}

/** Where a part stands after people wrote around it. `null` when they wrote inside it. */
export const placeOf = (before: string, now: string, { from, to }: Place): Place | null => {
  if (before === now) return { from, to };
  const most = Math.min(before.length, now.length);
  let start = 0;
  while (start < most && before[start] === now[start]) start++;
  let end = 0;
  while (end < most - start && before[before.length - 1 - end] === now[now.length - 1 - end]) end++;
  const moved = now.length - before.length;
  if (start >= to) return { from, to };
  return before.length - end <= from ? { from: from + moved, to: to + moved } : null;
};

type TextField = HTMLTextAreaElement | HTMLInputElement;

/* As if the reader had typed it: the page hears of it, and the keys for undo bring the old text back. */
const type = (field: TextField, { from, to }: Place, text: string): Place | null => {
  if (field.readOnly || field.disabled) return null;
  const rest = field.value.length - to;
  field.focus();
  field.setSelectionRange(from, to);
  if (text === '' ? from !== to && !document.execCommand('delete') : !document.execCommand('insertText', false, text)) {
    field.setRangeText(text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const place = { from, to: Math.max(from, field.value.length - rest) };
  field.setSelectionRange(place.from, place.to);
  return place;
};

const remember = (field: TextField, place: Place, isPart: boolean): HeldText => {
  const before = field.value;
  const write = (at: Place, text: string) => {
    const written = type(field, at, text);
    return written && remember(field, written, true);
  };
  /* Whatever was written meanwhile belongs to the whole text. */
  const find = () => (isPart || before === field.value ? placeOf(before, field.value, place) : null);
  return {
    text: before.slice(place.from, place.to),
    isPart,
    replace: text => {
      const now = find();
      return now && write(now, text);
    },
    after: text => {
      const now = isPart ? find() : null;
      const at = now?.to ?? field.value.length;
      const gap = at === 0 ? '' : now || field.localName === 'input' ? ' ' : '\n\n';
      return write({ from: at, to: at }, gap + text);
    },
  };
};

/** The field inside an element, as a text that can be read and written. */
export const fieldTarget = (box: Element | null): TextTarget | null => {
  const field = box?.querySelector<TextField>('textarea, input:not([type=checkbox], [type=radio])');
  if (!field) return null;
  return {
    hold: () => {
      const from = field.selectionStart ?? 0;
      const to = field.selectionEnd ?? 0;
      const isPart = field.value.slice(from, to).trim() !== '' && to - from < field.value.length;
      return remember(field, isPart ? { from, to } : { from: 0, to: field.value.length }, isPart);
    },
    focus: () => field.focus(),
  };
};
