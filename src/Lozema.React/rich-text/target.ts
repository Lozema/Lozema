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
