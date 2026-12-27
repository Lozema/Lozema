import type { CalendarEvent } from '../event-calendar/events';

/* What a card can show, as JSON. `ModuleCard` in C# writes the same; both sides are tested with tests/cards/cards.json. */
type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
interface CardBase {
  /** Without it, the first one. */
  version?: number | undefined;
  title: string;
  /** Where the title leads. */
  href?: string | undefined;
}
interface Format {
  /** Three letters, such as "SAR": the numbers are amounts of money. */
  currency?: string | undefined;
  decimals?: number | undefined;
}
export interface FigureCard extends CardBase, Format {
  kind: 'figure';
  value: number;
  /** The share of change: 0.12 is 12% more. */
  change?: number | undefined;
  /** Which direction is good. */
  better?: 'up' | 'down' | undefined;
  /** What it is compared with. */
  note?: string | undefined;
  trend?: readonly (number | null)[] | undefined;
}
export interface ListCard extends CardBase {
  kind: 'list';
  items: readonly { title: string; text?: string | undefined; href?: string | undefined; value?: string | undefined; tone?: Tone | undefined }[];
}
export interface TableCard extends CardBase {
  kind: 'table';
  columns: readonly ({ title: string; kind?: 'text' | 'number' | 'yesNo' | 'date' | 'moment' | undefined } & Format)[];
  /** One cell for each column. The first one names the row. */
  rows: readonly { cells: readonly (string | number | boolean | null)[]; href?: string | undefined }[];
}
export interface ChartCard extends CardBase, Format {
  kind: 'chart';
  look: 'columns' | 'bars' | 'line';
  /** What a person would say about the picture in one sentence. It is read out. */
  summary: string;
  /** What the categories are, such as "Month". */
  axis: string;
  /** Names, or days as `2026-12-22`. */
  categories: readonly string[];
  /** One value for each category. `null` is a missing value; it is not zero. */
  series: readonly { name: string; values: readonly (number | null)[] }[];
}
export interface CalendarCardData extends CardBase {
  kind: 'calendar';
  /** The day that is chosen at first. Without it, today. */
  day?: string | undefined;
  events: readonly Pick<CalendarEvent, 'title' | 'start' | 'end' | 'tone' | 'href'>[];
}
export interface TimelineCard extends CardBase {
  kind: 'timeline';
  /** The newest first. `text` is the whole sentence. */
  entries: readonly { time: string; text: string; actor?: string | undefined; detail?: string | undefined }[];
}
export type CardData = FigureCard | ListCard | TableCard | ChartCard | CalendarCardData | TimelineCard;

/** The newest description that the card can draw. */
export const NEWEST = 1;

/** Where the description is wrong, such as `items[2].title`. */
class Fault extends Error {}
/** Reads one value, and says where it stands when it does not fit. */
type Reads<Value> = (value: unknown, at: string) => Value;
type Shape = Record<string, Reads<unknown>>;
type Read<S extends Shape> = { [Key in keyof S]: ReturnType<S[Key]> };
const wrong = (at: string): never => { throw new Fault(at); };

const LONGEST = 1000;
const text: Reads<string> = (value, at) => (typeof value === 'string' && value.length <= LONGEST ? value : wrong(at));
const name: Reads<string> = (value, at) => (text(value, at).trim() ? value as string : wrong(at));
const number: Reads<number> = (value, at) => (Number.isFinite(value) ? value as number : wrong(at));
const digits: Reads<number> = (value, at) => (Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 10 ? value as number : wrong(at));
const currency: Reads<string> = (value, at) => (/^[A-Z]{3}$/.test(text(value, at)) ? value as string : wrong(at));
const cell: Reads<string | number | boolean | null> = (value, at) => (value === null || typeof value === 'boolean' ? value : typeof value === 'number' ? number(value, at) : text(value, at));
/* A day that does not exist, such as 30 February, would become another one. */
const day: Reads<string> = (value, at) => {
  const written = text(value, at);
  return /^\d{4}-\d\d-\d\d$/.test(written) && !Number.isNaN(Date.parse(written)) && new Date(written).toISOString().startsWith(written) ? written : wrong(at);
};
const moment: Reads<string> = (value, at) => (/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:\d\d)$/.test(text(value, at)) && !Number.isNaN(Date.parse(value as string)) ? value as string : wrong(at));
const dayOrMoment: Reads<string> = (value, at) => (text(value, at).length === 10 ? day : moment)(value, at);
const oneOf = <const Word extends string>(...words: readonly Word[]): Reads<Word> => (value, at) => words.find(one => one === value) ?? wrong(at);
const opt = <Value>(reads: Reads<Value>): Reads<Value | undefined> => (value, at) => (value === undefined || value === null ? undefined : reads(value, at));
const orNull = <Value>(reads: Reads<Value>): Reads<Value | null> => (value, at) => (value === null ? null : reads(value, at));
const list = <Value>(reads: Reads<Value>, most: number, least = 0): Reads<Value[]> => (value, at) => (Array.isArray(value) && value.length <= most && value.length >= least ? value.map((one, place) => reads(one, `${at}[${place}]`)) : wrong(at));
/** Only the known names are taken over, so nothing else can reach the page. */
const object = <S extends Shape>(shape: S): Reads<Read<S>> => (value, at) => (typeof value === 'object' && value !== null && !Array.isArray(value)
  ? Object.fromEntries(Object.entries(shape).map(([key, reads]) => [key, reads((value as Record<string, unknown>)[key], at ? `${at}.${key}` : key)])) as Read<S>
  : wrong(at));

/** The address as it is when it may be a link, and nothing otherwise: `javascript:` and its kind never reach the page. */
export const safeAddress = (href: string, allows?: (address: URL) => boolean): string | undefined => {
  if (!URL.canParse(href, document.baseURI)) return undefined;
  const address = new URL(href, document.baseURI);
  return /^(https?|mailto|tel):$/.test(address.protocol) && (allows?.(address) ?? true) ? href : undefined;
};

const TONE = oneOf('neutral', 'info', 'success', 'warning', 'danger');
const FORMAT = { currency: opt(currency), decimals: opt(digits) };
const shapesOf = (address: Reads<string | undefined>) => {
  const base = { title: name, href: address };
  return {
    figure: object({ ...base, ...FORMAT, value: number, change: opt(number), better: opt(oneOf('up', 'down')), note: opt(text), trend: opt(list(orNull(number), 400)) }),
    list: object({ ...base, items: list(object({ title: name, text: opt(text), href: address, value: opt(text), tone: opt(TONE) }), 50) }),
    table: object({ ...base, columns: list(object({ ...FORMAT, title: name, kind: opt(oneOf('text', 'number', 'yesNo', 'date', 'moment')) }), 12, 1), rows: list(object({ cells: list(cell, 12, 1), href: address }), 100) }),
    chart: object({ ...base, ...FORMAT, look: oneOf('columns', 'bars', 'line'), summary: name, axis: name, categories: list(name, 400), series: list(object({ name, values: list(orNull(number), 400) }), 5, 1) }),
    calendar: object({ ...base, day: opt(day), events: list(object({ title: name, start: dayOrMoment, end: opt(dayOrMoment), tone: opt(TONE), href: address }), 500) }),
    timeline: object({ ...base, entries: list(object({ time: moment, text: name, actor: opt(name), detail: opt(text) }), 50) }),
  } satisfies { [Kind in CardData['kind']]: Reads<Omit<Extract<CardData, { kind: Kind }>, 'kind' | 'version'>> };
};

export type ReadCard = { card: CardData } | { isNewer: true } | { fault: string; title: string | undefined };

/** Reads what came as JSON. It may be anything: a fault is given back and never thrown. */
export const readCard = (value: unknown, allows?: (address: URL) => boolean): ReadCard => {
  const given = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  try {
    const { version = NEWEST, kind } = given;
    if (number(version, 'version') > NEWEST) return { isNewer: true };
    const shapes = shapesOf((href, at) => { const written = opt(text)(href, at); return written ? safeAddress(written, allows) : undefined; });
    const known = oneOf(...Object.keys(shapes) as CardData['kind'][])(kind, 'kind');
    const card = { ...shapes[known](given, ''), kind: known } as CardData;
    /* A value too much or too few would stand under the wrong name. */
    if (card.kind === 'table') card.rows.forEach(({ cells }, at) => cells.length === card.columns.length || wrong(`rows[${at}].cells`));
    if (card.kind === 'chart') {
      card.series.forEach(({ values }, at) => values.length === card.categories.length || wrong(`series[${at}].values`));
      if (new Set(card.categories).size < card.categories.length) wrong('categories');
    }
    return { card };
  } catch (error) {
    if (!(error instanceof Fault)) throw error;
    return { fault: error.message, title: typeof given.title === 'string' ? given.title.slice(0, 200) : undefined };
  }
};
