import { normalize } from '@lozema/core';

/** Red, green and blue from 0 to 255, and the opacity from 0 to 1. */
export interface Rgba { r: number; g: number; b: number; a: number }
/** Hue from 0 to 360, saturation and brightness from 0 to 100: the way in which the field of the picker is laid out. */
export interface Hsv { h: number; s: number; v: number }
export type ColorNotation = 'hex' | 'rgb' | 'hsl';

const within = (value: number, most: number) => Math.min(most, Math.max(0, value));
/* `f(n)` of the CSS specification for hsl(). */
const rgbOfHsl = (h: number, s: number, l: number) => {
  const part = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return { r: part(0), g: part(8), b: part(4) };
};
export const rgbOfHsv = ({ h, s, v }: Hsv): Omit<Rgba, 'a'> => {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(2.55 * v * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return { r: part(5), g: part(3), b: part(1) };
};
const hueOf = ({ r, g, b }: Omit<Rgba, 'a'>) => {
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)];
  const wide = most - least;
  if (!wide) return 0;
  const turn = most === r ? ((g - b) / wide) % 6 : most === g ? (b - r) / wide + 2 : (r - g) / wide + 4;
  return (turn * 60 + 360) % 360;
};
/** A gray has no hue, and black no saturation: the ones that were there before stay, so the handles do not jump. */
export const hsvOf = (color: Omit<Rgba, 'a'>, before: Hsv = { h: 0, s: 0, v: 0 }): Hsv => {
  const [most, least] = [Math.max(color.r, color.g, color.b), Math.min(color.r, color.g, color.b)];
  return { h: most === least ? before.h : hueOf(color), s: most ? ((most - least) / most) * 100 : before.s, v: most / 2.55 };
};

const share = (text: string | undefined) => (text === undefined ? 1 : within(text.endsWith('%') ? Number.parseFloat(text) / 100 : Number(text), 1));
/** Reads `#138296`, `138296`, `#fff`, `#13829680`, `rgb(19 130 150 / 50%)`, `rgba(19, 130, 150, .5)` and `hsl(189 77% 33%)`, also with Arabic digits. `null` for anything else. */
export const parseColor = (typed: string): Rgba | null => {
  const text = normalize(typed).trim();
  const [, digits] = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(text) ?? [];
  if (digits) {
    const long = digits.length < 6 ? [...digits].map(digit => digit + digit).join('') : digits;
    const [r = 0, g = 0, b = 0, a = 255] = long.match(/../g)!.map(pair => Number.parseInt(pair, 16));
    return { r, g, b, a: a / 255 };
  }
  const [, kind, inside] = /^(rgb|hsl)a?\(([^()]*)\)$/.exec(text) ?? [];
  const parts = inside?.trim().split(/[\s,/]+/) ?? [];
  if (parts.length < 3 || parts.length > 4 || !parts.every(part => /^-?(\d+\.?\d*|\.\d+)(%|deg)?$/.test(part))) return null;
  const a = share(parts[3]);
  const [x, y, z] = parts.map(part => Number.parseFloat(part)) as [number, number, number];
  if (kind === 'hsl') {
    const { r, g, b } = rgbOfHsl(((x % 360) + 360) % 360, within(y, 100) / 100, within(z, 100) / 100);
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
  }
  const [r, g, b] = [x, y, z].map((value, at) => Math.round(within(parts[at]!.endsWith('%') ? value * 2.55 : value, 255))) as [number, number, number];
  return { r, g, b, a };
};

/** The color as CSS reads it. Without `a`, or with 1, nothing is said about the opacity. */
export const writeColor = ({ r, g, b, a }: Rgba, notation: ColorNotation = 'hex'): string => {
  const isFaded = Math.round(a * 255) < 255;
  if (notation === 'hex') return `#${[r, g, b, ...(isFaded ? [a * 255] : [])].map(part => Math.round(part).toString(16).padStart(2, '0')).join('')}`;
  const end = isFaded ? ` / ${Math.round(a * 100)}%` : '';
  if (notation === 'rgb') return `rgb(${r} ${g} ${b}${end})`;
  const [most, least] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255];
  const l = (most + least) / 2;
  const s = most === least ? 0 : (most - least) / (1 - Math.abs(2 * l - 1));
  return `hsl(${Math.round(hueOf({ r, g, b }))} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${end})`;
};

const lightOf = (color: Omit<Rgba, 'a'>) => {
  const [r, g, b] = [color.r, color.g, color.b].map(part => (part / 255 <= 0.04045 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** How well a color is seen on a background, from 1 to 21, as WCAG counts it. A see-through color is first laid on the background. */
export const contrastBetween = (color: Rgba, background: Rgba): number => {
  const mixed = (one: number, under: number) => one * color.a + under * (1 - color.a);
  const [x, y] = [lightOf({ r: mixed(color.r, background.r), g: mixed(color.g, background.g), b: mixed(color.b, background.b) }), lightOf(background)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
