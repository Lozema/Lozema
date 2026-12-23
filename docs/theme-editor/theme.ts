import { highContrast, themes } from '@lozema/core';

/** What a person has made: a copy of a theme under a name of its own, with other colors. */
export interface Draft {
  base: string;
  id: string;
  /** Token without `--lozema-`, and its color. */
  changes: Readonly<Record<string, string>>;
}
export const newDraft: Draft = { base: 'haly', id: 'my-theme', changes: {} };

/** The values of these four never change without the owner of Lozema: tests/tokens/locked-blue-tokens.json. */
export const lockedThemes: readonly string[] = ['azure-accessible', 'azure-classic', 'azure-dark', highContrast];
const taken: readonly string[] = [...themes.map(theme => theme.id), highContrast, 'device'];

/** The name becomes a part of the style sheet, and it must not be the name of a Lozema theme. */
export const nameProblem = (id: string): 'form' | 'taken' | null => {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) return 'form';
  return taken.includes(id) ? 'taken' : null;
};

/** The color as #rrggbb or rgba(), or null when it is none. Names of other tokens are refused, because they could point at each other. */
export const colorOf = (text: string): string | null => {
  if (!CSS.supports('color', text) || /var\(|current|inherit|initial|unset|revert/i.test(text)) return null;
  const pen = document.createElement('canvas').getContext('2d')!;
  pen.fillStyle = text;
  /* Colors outside of sRGB keep their own form, which the contrast check does not read. */
  return /^(#|rgba)/.test(pen.fillStyle) ? pen.fillStyle : null;
};

/** The style rules of a theme as the page has loaded them, so that a copy is always a copy of what Lozema ships. */
const rulesOf = (base: string): { selector: string; body: string; names: string[] }[] => {
  const own = `[data-lz-theme="${base}"]`;
  return [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).flatMap(rule => {
    if (!(rule instanceof CSSStyleRule)) return [];
    const selector = rule.selectorText.split(',').map(part => part.trim().replaceAll("'", '"')).find(part => part.startsWith(own));
    return selector && /^(:lang\(\w+\))?$/.test(selector.slice(own.length)) ? [{ selector: selector.slice(own.length), body: rule.style.cssText, names: [...rule.style] }] : [];
  });
};

const known = (changes: Draft['changes']) => Object.entries(changes).toSorted(([a], [b]) => a.localeCompare(b));

/** The style sheet of the new theme. It needs lozema-core.css before it and changes no theme of Lozema. */
export const cssOf = ({ base, id, changes }: Draft): string => {
  const rules = rulesOf(base);
  const lines = (body: string) => body.split(/;\s*(?=--|color-scheme)/).map(line => `  ${line.replace(/;$/, '')};`);
  return rules.map(({ selector, body }, i) => {
    const own = i === 0 ? known(changes).map(([name, color]) => `  --lozema-${name}: ${color};`) : [];
    return `[data-lz-theme="${id}"]${selector} {\n${[...lines(body).filter(line => !own.some(mine => mine.split(':')[0] === line.split(':')[0])), ...own].join('\n')}\n}\n`;
  }).join('\n');
};

/** The changes, and every color of the theme as it is shown. */
export const jsonOf = (draft: Draft, colors: Readonly<Record<string, string>>): string =>
  `${JSON.stringify({ name: draft.id, basedOn: draft.base, changes: Object.fromEntries(known(draft.changes)), colors }, null, 2)}\n`;

const groups = {
  text: /^text-|^icon-|^code-/,
  surface: /^bg-|^track|^scrim|^mark-/,
  border: /^border-|^ring-|^field-/,
  action: /^action-|^accent|^button-|^check-|^switch-|^count-|^disabled-/,
  header: /^header-|^rail-/,
  nav: /^nav-/,
  table: /^grid-|^tab-/,
  status: /^(success|danger|warning|info|neutral|toast|hover-on)-/,
  chart: /^chart-|^stat-/,
} as const;
export type GroupId = keyof typeof groups;

/** The names of the color tokens that a theme sets, in the groups of the page. Colors without a role are not among them. */
export const tokenGroups = (scope: HTMLElement, base: string): Record<GroupId, string[]> => {
  const style = getComputedStyle(scope);
  const defaults = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).filter(rule => rule instanceof CSSStyleRule && rule.selectorText.split(',').some(part => part.trim() === '[data-lz-theme]')).flatMap(rule => [...(rule as CSSStyleRule).style]);
  const names = [...new Set([...rulesOf(base).flatMap(rule => rule.names), ...defaults])]
    .filter(name => name.startsWith('--lozema-') && CSS.supports('color', style.getPropertyValue(name).trim()))
    .map(name => name.slice('--lozema-'.length));
  const left = new Set(names);
  return Object.fromEntries(Object.entries(groups).map(([id, rule]) => {
    const own = [...left].filter(name => rule.test(name));
    for (const name of own) left.delete(name);
    return [id, own];
  })) as Record<GroupId, string[]>;
};

const KEY = 'lozema-theme-draft';
/** The draft stays in this browser until the person starts over. */
export const keepDraft = (draft: Draft): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    /* A browser that refuses to store loses the draft with the page, nothing else. */
  }
};
export const keptDraft = (): Draft => {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Draft> | null;
    if (!kept || typeof kept.id !== 'string' || !taken.includes(kept.base ?? '')) return newDraft;
    const changes = Object.entries(kept.changes ?? {}).flatMap(([name, value]) => {
      const color = /^[a-z0-9-]+$/.test(name) && typeof value === 'string' ? colorOf(value) : null;
      return color ? [[name, color] as const] : [];
    });
    return { base: kept.base!, id: kept.id, changes: Object.fromEntries(changes) };
  } catch {
    return newDraft;
  }
};
