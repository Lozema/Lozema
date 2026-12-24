/* What the build writes into each page of the library. */
export interface Property {
  name: string;
  type: string;
  kind: 'boolean' | 'choice' | 'string' | 'number' | 'node' | 'event' | 'other';
  values?: (string | number)[];
  required: boolean;
  initial?: string;
  words: string;
}
/** One attribute in the code of the playground. `bound` ones come from the state of the example. */
export interface Attribute {
  name: string;
  from: number;
  to: number;
  value?: string | number | boolean;
  bound?: boolean;
}
export interface Play {
  code: string;
  /** The first `<Name ...>` in the code. Missing for what is not a component, such as the colors. */
  tag?: { end: number; attributes: Attribute[]; children?: Omit<Attribute, 'name'> };
  /** The example stands in a `Field`, which can show an error. */
  field: boolean;
}
export interface UsageWords {
  when: string;
  not: string;
  keys: { keys: string; words: string }[];
  reader: string;
  arabic: string;
  near: { name: string; title: string }[];
}
export interface PartData {
  name: string;
  title: string;
  use: string;
  group: string;
  from: string;
  id: string;
  version: string;
  code: string;
  properties: Property[];
  /** It also takes the attributes of HTML. */
  html: boolean;
  /** Something opens over the page, which needs room. */
  tall: boolean;
  play: Play;
  usage: UsageWords;
  tests: { file: string; href: string; names: string[] }[];
}
export type Given = Readonly<Record<string, string | number | boolean>>;
