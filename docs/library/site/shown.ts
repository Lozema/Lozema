import type { PartData, Property } from './page-data';
import type { Trial } from './trial';

const attributeOf = (data: PartData, name: string) => (name === 'children' ? data.play.tag?.children : data.play.tag?.attributes.find(one => one.name === name));

/** The states that this component knows, besides the look under the pointer. */
export const statesOf = (data: PartData) => {
  const has = (name: string) => data.properties.some(one => one.name === name && one.kind === 'boolean') && !attributeOf(data, name)?.bound;
  return { disabled: has('disabled'), busy: has('busy'), readOnly: has('readOnly'), error: data.play.field || data.properties.some(one => one.name === 'error') };
};

/** The properties that the playground offers. What comes from the state of the example is left alone, or the example would stop working. */
export const controlsOf = (data: PartData): Property[] =>
  data.play.tag ? data.properties.filter(one => ['boolean', 'choice', 'string', 'number', 'node'].includes(one.kind) && !['disabled', 'busy', 'readOnly', 'error', 'id', 'className'].includes(one.name) && !attributeOf(data, one.name)?.bound && !(one.name === 'defaultValue' && attributeOf(data, 'value'))) : [];

/** What stands in the example: the value that a control starts with. */
export const valueInCode = (data: PartData, name: string) => attributeOf(data, name)?.value;

/** Lists that the example gives. "Empty" takes them away. */
const emptied = (data: PartData) => Object.fromEntries(data.properties.filter(one => one.type.endsWith('[]') && attributeOf(data, one.name)).map(one => [one.name, []]));
export const canBeEmpty = (data: PartData) => Object.keys(emptied(data)).length > 0;

/** What a trial changes in the example. */
export const changesOf = (data: PartData, { given, state, content }: Pick<Trial, 'given' | 'state' | 'content'>, error: string) => {
  const own = { ...given, ...(content === 'empty' ? emptied(data) : {}), ...(state === 'disabled' || state === 'busy' || state === 'readOnly' ? { [state]: true } : {}) };
  if (state !== 'error') return { [data.name]: own };
  return data.properties.some(one => one.name === 'error') ? { [data.name]: { ...own, error } } : { [data.name]: own, Field: { error } };
};

const written = (name: string, value: string | number | boolean) => {
  if (value === true) return name;
  if (typeof value === 'string' && !/["\\\n{}<>]/.test(value)) return `${name}="${value}"`;
  return `${name}={${typeof value === 'string' ? JSON.stringify(value) : String(value)}}`;
};

/** The code of the example with the chosen properties in it. */
export const codeWith = ({ code, tag }: PartData['play'], { given, state }: Pick<Trial, 'given' | 'state'>): string => {
  if (!tag) return code;
  const values = { ...given, ...(state === 'disabled' || state === 'busy' || state === 'readOnly' ? { [state]: true } : {}) };
  const edits: { from: number; to: number; text: string }[] = [];
  /* A new attribute stands like the last one: on its own line or on the same. */
  const gap = /\s+$/.exec(code.slice(0, tag.attributes.at(-1)?.from ?? 0))?.[0] ?? ' ';
  for (const [name, value] of Object.entries(values)) {
    const at = name === 'children' ? tag.children : tag.attributes.find(one => one.name === name);
    if (name === 'children') {
      if (at) edits.push({ from: at.from, to: at.to, text: /[<>{}]/.test(String(value)) ? `{${JSON.stringify(value)}}` : String(value) });
    } else edits.push(at ? { from: at.from, to: at.to, text: written(name, value) } : { from: tag.end, to: tag.end, text: `${gap}${written(name, value)}` });
  }
  return edits.toSorted((a, b) => b.from - a.from).reduce((text, { from, to, text: put }) => text.slice(0, from) + put + text.slice(to), code);
};
