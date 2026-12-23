import { iconPaths, type IconName } from './paths';

export const iconNames = /* @__PURE__ */ Object.keys(iconPaths) as IconName[];

/* Icons that point along the line of reading. All others look the same in both directions: a clock, a check mark or a search glass never turns around. */
const directional: ReadonlySet<IconName> = new Set(['next', 'back', 'last', 'first', 'arrow', 'out', 'send', 'list', 'panel']);

/** The classes of an icon. An icon that points somewhere turns around in Arabic; `more` is drawn as three dots. */
export const iconClass = (name: IconName): string => `lz-icon${directional.has(name) ? ' lz-flip' : ''}${name === 'more' ? ' lz-icon-dots' : ''}`;

/** The markup of an icon, for pages without React. It is decoration: the button or the text beside it carries the name. */
export const iconMarkup = (name: IconName): string => `<svg class="${iconClass(name)}" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
