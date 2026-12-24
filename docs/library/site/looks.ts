/* Which variants and states a page shows beside each other. The page and the build both ask here. */
import type { Given, Look, PartData } from './page-data';
import { controlsOf, statesOf } from './shown.ts';

/* Properties that change the look. The others change what a component does, which a still picture cannot show. */
const looks = new Set(['variant', 'tone', 'size', 'state', 'kind', 'shape', 'layout', 'code', 'digits']);
const switches = new Set(['joined', 'cards', 'row', 'vertical', 'stacked', 'steps', 'clearable', 'mixed', 'large', 'live', 'multiline', 'collapsible', 'iconOnly', 'hijri', 'gone', 'byDay', 'selectAll', 'loadingMore', 'saving', 'group', 'required', 'wrap']);

/* They have keys, but their example has no control: a link comes only with a property, or the editor is loaded later. */
const withoutControl = new Set(['ErrorSummary', 'Callout', 'Person', 'KpiTile', 'RichTextEditor']);

/** Nothing for a component that opens over the page: its closed example shows only the button that opens it. */
export const looksOf = (data: Omit<PartData, 'looks'>): Look[] => {
  if (data.frame || data.framework) return [];
  const own = controlsOf(data).flatMap((one): Look[] => {
    const look = (value: string | number | boolean, given: Given): Look => ({ id: `${one.name} ${value}`, written: value === true ? one.name : typeof value === 'string' ? `${one.name}="${value}"` : `${one.name}={${value}}`, given });
    if (one.kind === 'choice' && (data.controls || looks.has(one.name))) return one.values!.map(value => look(value, { [one.name]: value }));
    if (one.kind === 'boolean' && (data.controls || switches.has(one.name))) return [look(true, { [one.name]: true })];
    return [];
  });
  if (data.controls) return own;
  if (!data.play.tag || data.play.tag.attributes.some(one => one.name === 'open')) return [];
  const known = statesOf(data);
  /* What takes no key has no control inside that could be pointed at. */
  const forced = data.usage.keys.length && !withoutControl.has(data.name) ? (['hover', 'focus', 'pressed'] as const) : [];
  return [...own, ...forced.map(state => ({ id: state, state })), ...(['disabled', 'busy', 'readOnly', 'error'] as const).filter(state => known[state]).map(state => ({ id: state, state }))];
};
