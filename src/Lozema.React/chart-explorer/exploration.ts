/* What a person has chosen, and reading it back. A page needs this before it loads the chart, so it is apart from the rules for the kinds. */

export interface ExploreDimension {
  /** The name on the server. */
  id: string;
  title: string;
  /** `time` for moments in their order, `order` for steps such as days of the week or states, `names` for everything else. */
  type: 'time' | 'order' | 'names';
  /** Dimensions of the same field, such as its day and its month, do not divide each other. */
  field?: string | undefined;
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
export const KINDS: readonly ExploreKind[] = ['column', 'line', 'bar', 'stacked', 'donut', 'heatmap'];

export const isSameField = (one: ExploreDimension, other: ExploreDimension) => one.id === other.id || (one.field !== undefined && one.field === other.field);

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
    split: open.find(one => one.id === split && !isSameField(one, first))?.id ?? null,
    kind: KINDS.find(one => one === kind) ?? null,
  };
}
