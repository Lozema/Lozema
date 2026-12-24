import type { ComboItem } from '../index';

/* On its own, so that the types of the package do not ask for the editor inside it. */
export interface RichTextMention {
  /** The name of the list, such as "People". */
  label: string;
  /** Who can be named after an @. */
  people: readonly ComboItem[];
  /** The text keeps only the name, so the page remembers whom it means. */
  onMention: (person: ComboItem) => void;
}
