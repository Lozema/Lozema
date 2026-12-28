/** @jsxImportSource react */
import { Field, Select } from '@lozema/react';
import { nameOf, type WorkflowStatus } from '../client.ts';
import { inPlaceOf } from './flow.ts';

/** For each status of the old workflow the one of the new workflow, by their numbers. What nobody chose has the same meaning. */
export const pairsOf = (old: readonly WorkflowStatus[], next: readonly WorkflowStatus[], chosen: Readonly<Record<number, number>>): Record<number, number> =>
  Object.fromEntries(old.map(one => [one.StatusId, chosen[one.StatusId] ?? inPlaceOf(one, next).StatusId]));

export function StatusPairs({ old, next, chosen, onChange }: { old: readonly WorkflowStatus[]; next: readonly WorkflowStatus[]; chosen: Readonly<Record<number, number>>; onChange: (chosen: Record<number, number>) => void }) {
  const pairs = pairsOf(old, next, chosen);
  return old.map(one => <Field key={one.StatusId} layout="start" label={nameOf(one)}><Select required value={String(pairs[one.StatusId])} items={next.map(status => ({ value: String(status.StatusId), text: nameOf(status) }))} onChange={value => onChange({ ...chosen, [one.StatusId]: Number(value) })} /></Field>);
}
