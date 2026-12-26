/* Charts of one line for the cell of a table, without React: `import { microBullet, microElement } from '@lozema/core/microcharts'`.
   The page also loads `lozema-microcharts.css`. The React parts in `@lozema/react/microcharts` draw the same shapes. */
import { formatNumber, formatPercent, type Language, type Reader } from '../../index';

export type MicroShape = readonly [tag: 'rect' | 'circle' | 'path', attributes: Readonly<Record<string, string | number>>];
export interface Micro {
  width: number;
  shapes: readonly MicroShape[];
  /** The number beside the picture. */
  short: string;
  /** Everything the picture says, for people who listen. */
  text: string;
}
type Format = ((value: number) => string) | undefined;
export interface MicroBulletOptions {
  /** The value. */
  value: number;
  /** An upright line across the bar. */
  target?: number | undefined;
  /** The end of the bar. Give all rows of a column the same one, so that they can be compared. */
  max?: number | undefined;
  /** How the number is written, such as `formatMoney`. Without it, a plain number. */
  format?: Format;
}
export interface MicroDeltaOptions {
  /** The change: above zero is more. */
  value: number;
  /** The largest change of the column, in either direction. It fills half of the picture. */
  most: number;
  /** Gets the change without its sign, because an arrow and a word say it. Without it, a percentage. */
  format?: Format;
  /** Which direction is good. A falling cost is better. */
  better?: 'up' | 'down' | undefined;
}
export interface MicroShareOptions {
  /** The part. */
  value: number;
  /** The whole that the value is a part of. */
  of: number;
  /** How the number is written, such as `formatMoney`. Without it, a plain number. */
  format?: Format;
}
export interface MicroStep {
  name: string;
  state: 'done' | 'current' | 'late' | 'todo';
}
export interface MicroStepsOptions {
  /** At most ten, in their order. Each has a name and a state. */
  steps: readonly MicroStep[];
}

/** One height for all, lower than the line of a compact row. */
export const MICRO_HEIGHT = 16;
const WIDTH = 72;
const MOST_STEPS = 10;
const STEP = 14;
const words = {
  ar: { target: 'الهدف', above: 'أعلى من الهدف', below: 'أقل من الهدف', on: 'عند الهدف', up: 'زيادة', down: 'انخفاض', same: 'بلا تغيير', better: 'أفضل', worse: 'أسوأ', of: '# من #', now: 'الآن', late: 'متأخر', all: 'اكتملت كل الخطوات' },
  en: { target: 'target', above: 'above the target', below: 'below the target', on: 'on the target', up: 'up', down: 'down', same: 'no change', better: 'better', worse: 'worse', of: '# of #', now: 'now', late: 'late', all: 'all steps are done' },
} satisfies Record<Language, Record<string, string>>;

const round = (value: number) => Math.round(value * 10) / 10;
const joined = (reader: Reader, parts: readonly (string | false | undefined)[]) => parts.filter(Boolean).join(reader.language === 'ar' ? '، ' : ', ');
const ofWords = (reader: Reader, one: string, other: string) => { const rest = [one, other]; return words[reader.language].of.replaceAll('#', () => rest.shift()!); };
/** A bar between two places along the way, from the side where reading starts. */
const bar = (reader: Reader, from: number, to: number, height: number, name: string): MicroShape => {
  const wide = round(Math.max(0, to - from));
  return ['rect', { x: round(reader.language === 'ar' ? WIDTH - from - wide : from), y: (MICRO_HEIGHT - height) / 2, width: wide, height, rx: 1, class: name }];
};
const mark = (reader: Reader, at: number, height: number, name: string): MicroShape => ['path', { d: `M${round(reader.language === 'ar' ? WIDTH - at : at)} ${(MICRO_HEIGHT - height) / 2}v${height}`, class: name }];
const along = (value: number, end: number) => (end > 0 ? Math.min(1, Math.max(0, value / end)) * WIDTH : 0);

/** A value against its target. */
export const microBullet = ({ value, target, max, format }: MicroBulletOptions, reader: Reader): Micro => {
  const t = words[reader.language];
  const said = format ?? ((one: number) => formatNumber(one, reader));
  const end = max ?? Math.max(value, target ?? 0);
  return {
    width: WIDTH,
    shapes: [bar(reader, 0, WIDTH, 10, 'lz-micro-track'), bar(reader, 0, along(value, end), 6, 'lz-micro-bar'), ...(target === undefined ? [] : [mark(reader, Math.min(WIDTH - 1, Math.max(1, along(target, end))), 14, 'lz-micro-target')])],
    short: said(value),
    text: joined(reader, [said(value), target !== undefined && `${t.target} ${said(target)}`, target !== undefined && t[value > target ? 'above' : value < target ? 'below' : 'on']]),
  };
};

/** How much a value changed, from the middle to the side of more or of less. */
export const microDelta = ({ value, most, format, better = 'up' }: MicroDeltaOptions, reader: Reader): Micro => {
  const t = words[reader.language];
  const said = (format ?? ((one: number) => formatPercent(one, reader)))(Math.abs(value));
  const middle = WIDTH / 2;
  const reach = along(Math.abs(value), most) / 2;
  const tone = value ? ((value > 0) === (better === 'up') ? 'good' : 'bad') : undefined;
  return {
    width: WIDTH,
    shapes: [...(value ? [value > 0 ? bar(reader, middle, middle + reach, 8, `lz-micro-${tone}`) : bar(reader, middle - reach, middle, 8, `lz-micro-${tone}`)] : []), mark(reader, middle, MICRO_HEIGHT, 'lz-micro-zero')],
    short: value ? `${value > 0 ? '▲' : '▼'} ${said}` : t.same,
    text: value ? joined(reader, [`${t[value > 0 ? 'up' : 'down']} ${said}`, tone === 'good' ? t.better : t.worse]) : t.same,
  };
};

/** A part of a whole. */
export const microShare = ({ value, of, format }: MicroShareOptions, reader: Reader): Micro => {
  const said = format ?? ((one: number) => formatNumber(one, reader));
  const share = formatPercent(of > 0 ? value / of : 0, reader);
  return { width: WIDTH, shapes: [bar(reader, 0, WIDTH, 8, 'lz-micro-track'), bar(reader, 0, along(value, of), 8, 'lz-micro-bar')], short: share, text: joined(reader, [share, ofWords(reader, said(value), said(of))]) };
};

/** How far a record is on its way. Each state has a shape of its own: full, ring, a corner up when it is late, and small. */
export const microSteps = ({ steps }: MicroStepsOptions, reader: Reader): Micro => {
  if (steps.length > MOST_STEPS) throw new RangeError(`A small chart shows at most ${MOST_STEPS} steps, not ${steps.length}`);
  const t = words[reader.language];
  const width = Math.max(1, steps.length) * STEP;
  const x = (at: number) => { const place = (at + 0.5) * STEP; return reader.language === 'ar' ? width - place : place; };
  const middle = MICRO_HEIGHT / 2;
  const done = steps.filter(step => step.state === 'done').length;
  const now = steps.find(step => step.state === 'current' || step.state === 'late');
  const count = ofWords(reader, formatNumber(done, reader), formatNumber(steps.length, reader));
  return {
    width,
    shapes: [
      ...(steps.length > 1 ? [['path', { d: `M${x(0)} ${middle}H${x(steps.length - 1)}`, class: 'lz-micro-way' }] as const] : []),
      ...steps.map(({ state }, at): MicroShape => (state === 'late'
        ? ['path', { d: `M${x(at)} ${middle - 5.5}l5 9.5h-10z`, class: 'lz-micro-late' }]
        : ['circle', { cx: x(at), cy: middle, r: { done: 4, current: 4, todo: 2 }[state], class: `lz-micro-${state}` }])),
    ],
    short: count,
    text: joined(reader, [count, now ? `${t.now}: ${now.name}${now.state === 'late' ? ` (${t.late})` : ''}` : done === steps.length && done > 0 && t.all]),
  };
};

/** The element for the cell of a grid that is not made with React. `quiet` leaves the number out for the eye, because it stands in a column of its own. */
export const microElement = ({ width, shapes, short, text }: Micro, { quiet = false }: { quiet?: boolean | undefined } = {}): HTMLElement => {
  const box = document.createElement('span');
  box.className = 'lz-micro';
  const picture = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const set = (element: Element, attributes: Readonly<Record<string, string | number>>) => { for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value)); return element; };
  set(picture, { width, height: MICRO_HEIGHT, 'aria-hidden': 'true' });
  picture.append(...shapes.map(([tag, attributes]) => set(document.createElementNS('http://www.w3.org/2000/svg', tag), attributes)));
  box.append(picture);
  if (!quiet) {
    const number = document.createElement('bdi');
    number.className = 'lz-num';
    number.setAttribute('aria-hidden', 'true');
    number.textContent = short;
    box.append(number);
  }
  const said = document.createElement('span');
  said.className = 'lz-sr';
  said.textContent = text;
  box.append(said);
  return box;
};
