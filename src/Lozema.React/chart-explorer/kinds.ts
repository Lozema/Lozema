/* Which charts are right for a question. The rules are apart from the picture, so that they can be tested and used without it. */

export interface ExploreDimension {
  /** The name on the server. */
  id: string;
  title: string;
  /** `time` for moments in their order, `order` for steps such as days of the week or states, `names` for everything else. */
  type: 'time' | 'order' | 'names';
}
export interface ExploreMeasure {
  id: string;
  title: string;
  /** Whether the values of the parts make the value of the whole. That is right for amounts and numbers of records, and wrong for an average, a rate or a number of different customers. */
  adds: boolean;
  /** The dimensions that it can be divided by. Without it, all of them. */
  by?: readonly string[] | undefined;
}
export type ExploreKind = 'column' | 'bar' | 'line' | 'stacked' | 'donut' | 'heatmap';
/** What a person has chosen. It is plain data, so it can be kept in a saved view or in an address. */
export interface Exploration {
  measure: string;
  by: string;
  /** Divides each value once more. */
  split: string | null;
  /** `null` takes the chart that is right for the values, also when they change. */
  kind: ExploreKind | null;
}
/** One value of the answer. */
export interface ExploreRow {
  /** The value of the dimension, a day as `2026-12-22`. */
  by: string;
  /** The value of the second dimension. */
  split?: string | null | undefined;
  /** `null` where nothing was measured. */
  value: number | null;
}
export interface ExploreValues {
  /** In the order in which they are drawn. */
  categories: readonly string[];
  /** One without a second dimension. */
  series: readonly { id: string; values: readonly (number | null)[] }[];
  /** How many categories were left out, the smallest ones. */
  left: number;
}
export type ExploreReason = 'noOrder' | 'onePoint' | 'timeAcross' | 'manyNames' | 'manyMoments' | 'manySeries' | 'noSplit' | 'hasSplit' | 'isTime' | 'noSum' | 'negative' | 'manyParts' | 'manyColumns' | 'gaps';

export const KINDS: readonly ExploreKind[] = ['column', 'line', 'bar', 'stacked', 'donut', 'heatmap'];
/** More rows than this are not read. The largest ones stay. */
export const MOST_NAMES = 30;
/* Beside each other there is room for this many names, colors, moments and parts of a ring. */
const MOST_COLUMNS = 12;
const MOST_SERIES = 5;
const MOST_MOMENTS = 62;
const MOST_PARTS = 6;
const MOST_ACROSS = 24;

const sum = (values: readonly (number | null)[]) => values.reduce<number>((all, value) => all + (value ?? 0), 0);

/** The rows of the answer as a chart takes them: moments in their order, names with the largest first. */
export function valuesOf(rows: readonly ExploreRow[], dimension: ExploreDimension, measure: ExploreMeasure): ExploreValues {
  const at = new Map<string, Map<string, number | null>>();
  const splits = new Map<string, number>();
  for (const { by, split, value } of rows) {
    const id = split ?? '';
    const own = at.get(by) ?? new Map<string, number | null>();
    at.set(by, own.set(id, value));
    splits.set(id, (splits.get(id) ?? 0) + (value ?? 0));
  }
  const size = (by: string) => { const all = [...at.get(by)!.values()]; return measure.adds ? sum(all) : Math.max(...all.map(value => value ?? -Infinity)); };
  const known = [...at.keys()];
  const sorted = dimension.type === 'time' ? known.toSorted((a, b) => (a < b ? -1 : 1)) : dimension.type === 'order' ? known : known.map(by => ({ by, size: size(by) })).toSorted((a, b) => b.size - a.size).map(one => one.by);
  const categories = dimension.type === 'names' ? sorted.slice(0, MOST_NAMES) : sorted;
  const ids = [...splits].toSorted(([, a], [, b]) => b - a).map(([id]) => id);
  /* A part of a sum that is not in the answer is nothing. A missing average is not known. */
  const missing = measure.adds ? 0 : null;
  return { categories, left: sorted.length - categories.length, series: ids.map(id => ({ id, values: categories.map(by => at.get(by)!.get(id) ?? (at.get(by)!.has(id) ? null : missing)) })) };
}

/** Why a chart would give a wrong picture of these values, or `null` when it is right for them. */
export function reasonAgainst(kind: ExploreKind, { categories, series, left }: ExploreValues, dimension: ExploreDimension, measure: ExploreMeasure, isSplit: boolean): ExploreReason | null {
  const { type } = dimension;
  const all = series.flatMap(one => one.values);
  const isBelow = all.some(value => value !== null && value < 0);
  if (kind === 'heatmap') return isSplit ? (series.length > MOST_ACROSS ? 'manyColumns' : null) : 'noSplit';
  if (kind === 'donut') {
    if (isSplit) return 'hasSplit';
    if (!measure.adds) return 'noSum';
    if (type === 'time') return 'isTime';
    if (isBelow) return 'negative';
    if (all.includes(null)) return 'gaps';
    return categories.length + left > MOST_PARTS ? 'manyParts' : null;
  }
  if (kind === 'stacked') {
    if (!isSplit) return 'noSplit';
    if (!measure.adds) return 'noSum';
    if (isBelow) return 'negative';
  }
  if (series.length > MOST_SERIES) return 'manySeries';
  if (kind === 'bar') return type === 'time' ? 'timeAcross' : null;
  if (kind === 'line') return type === 'time' ? (categories.length < 2 ? 'onePoint' : null) : 'noOrder';
  if (type === 'time') return categories.length > MOST_MOMENTS ? 'manyMoments' : null;
  return categories.length + left > MOST_COLUMNS ? 'manyNames' : null;
}

export interface ExploreChoice {
  /** What is drawn: what was chosen when it is right, or else the first one that is. `null` when no chart is. */
  kind: ExploreKind | null;
  offered: readonly ExploreKind[];
  refused: readonly { kind: ExploreKind; reason: ExploreReason }[];
}
/** The charts that are right for these values, and the reasons against the others. */
export function choiceOf(wanted: ExploreKind | null, kinds: readonly ExploreKind[], values: ExploreValues, dimension: ExploreDimension, measure: ExploreMeasure, isSplit: boolean): ExploreChoice {
  const judged = kinds.map(kind => ({ kind, reason: reasonAgainst(kind, values, dimension, measure, isSplit) }));
  const offered = judged.filter(one => one.reason === null).map(one => one.kind);
  const refused = judged.flatMap(({ kind, reason }) => (reason === null ? [] : [{ kind, reason }]));
  /* Many moments are a line, names with long words are bars, and parts of parts stand on each other. */
  const best: readonly ExploreKind[] = dimension.type === 'time' ? (values.categories.length > MOST_COLUMNS ? ['line', 'column'] : ['column', 'line']) : dimension.type === 'order' ? ['column', 'bar'] : ['bar', 'column'];
  const kind = wanted !== null && offered.includes(wanted) ? wanted : [...best, ...offered].find(one => offered.includes(one)) ?? null;
  return { kind, offered, refused };
}

/** The dimensions that a measure can be divided by. */
export const dimensionsOf = (measure: ExploreMeasure | undefined, dimensions: readonly ExploreDimension[]): readonly ExploreDimension[] => dimensions.filter(({ id }) => !measure?.by || measure.by.includes(id));

/** An exploration that was saved or came in an address. What is broken, or no longer offered to this person, is replaced by the first that is. `null` when nothing is offered. */
export function readExploration(saved: unknown, measures: readonly ExploreMeasure[], dimensions: readonly ExploreDimension[]): Exploration | null {
  let given = saved;
  if (typeof saved === 'string') {
    try {
      given = JSON.parse(saved);
    } catch {
      given = null;
    }
  }
  const { measure, by, split, kind } = (typeof given === 'object' && given !== null ? given : {}) as Partial<Record<keyof Exploration, unknown>>;
  const chosen = measures.find(({ id }) => id === measure) ?? measures[0];
  const open = dimensionsOf(chosen, dimensions);
  const first = open.find(({ id }) => id === by) ?? open[0];
  if (!chosen || !first) return null;
  return {
    measure: chosen.id, by: first.id,
    split: open.find(({ id }) => id === split && id !== first.id)?.id ?? null,
    kind: KINDS.find(one => one === kind) ?? null,
  };
}
