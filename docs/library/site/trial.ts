/* What is chosen in the playground, and how it stands in the address: `#theme=haly-red&state=hover&p.variant=%22danger%22`.
   The page and the frame with the example read the same words, so a link shows exactly what somebody saw. */
import { isLanguage, type Language } from '@lozema/core';
import type { Given } from './page-data';
import { themeNames } from './themes.mjs';

export const themeIds = [...Object.keys(themeNames), 'contrast'];
export const densities = ['regular', 'compact', 'touch'] as const;
export const widths = ['full', '320', '390', '768', '1280'] as const;
export const states = ['normal', 'hover', 'focus', 'pressed', 'disabled', 'busy', 'readOnly', 'error'] as const;
export const contents = ['usual', 'long', 'mixed', 'empty'] as const;

export interface Trial {
  language: Language;
  theme: string;
  density: (typeof densities)[number];
  width: (typeof widths)[number];
  state: (typeof states)[number];
  content: (typeof contents)[number];
  given: Given;
}
export const startOf = (language: Language, theme = 'haly'): Trial => ({ language, theme, density: 'regular', width: 'full', state: 'normal', content: 'usual', given: {} });

const oneOf = <Value extends string>(all: readonly Value[], text: string | null, otherwise: Value): Value => all.find(one => one === text) ?? otherwise;

/** Writes only what differs from the start. */
export const write = (trial: Trial, start: Trial): string => {
  const words = new URLSearchParams();
  for (const key of ['language', 'theme', 'density', 'width', 'state', 'content'] as const) if (trial[key] !== start[key]) words.set(key, trial[key]);
  for (const [name, value] of Object.entries(trial.given)) words.set(`p.${name}`, JSON.stringify(value));
  return words.toString();
};

/** An address can be written by anybody: what is not known is left out, and a property is never more than a word, a number or yes and no. */
export const read = (text: string, start: Trial): Trial => {
  const words = new URLSearchParams(text);
  const given: Record<string, string | number | boolean> = {};
  for (const [key, value] of words) {
    if (!key.startsWith('p.')) continue;
    try {
      const one: unknown = JSON.parse(value);
      if (typeof one === 'string' || typeof one === 'number' || typeof one === 'boolean') given[key.slice(2)] = one;
    } catch {
      /* Not ours. */
    }
  }
  const language = words.get('language');
  return {
    language: isLanguage(language) ? language : start.language,
    theme: oneOf(themeIds, words.get('theme'), start.theme),
    density: oneOf(densities, words.get('density'), start.density),
    width: oneOf(widths, words.get('width'), start.width),
    state: oneOf(states, words.get('state'), start.state),
    content: oneOf(contents, words.get('content'), start.content),
    given,
  };
};
