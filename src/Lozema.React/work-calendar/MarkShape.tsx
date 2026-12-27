/** @jsxImportSource react */
import type { MarkKind } from './MonthGrid';

const SHAPES = 5;
/** The mark of one kind: a shape as well as a color. A kind that is not in the list has the first one. */
export function MarkShape({ kind, kinds }: { kind: string; kinds: readonly MarkKind[] }) {
  const index = kinds.findIndex(one => one.id === kind);
  return <i className="lz-cal-mark" data-shape={Math.max(0, index) % SHAPES} data-tone={kinds[index]?.tone ?? 'accent'} />;
}
