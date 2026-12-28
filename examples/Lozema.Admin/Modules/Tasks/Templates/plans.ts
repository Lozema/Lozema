import type { Priority } from '../client.ts';

/** A task of a template. The page changes only some of its fields and sends the others back as they came. */
export interface Plan { Key: number; ParentKey?: number; Title: string; Priority?: Priority; SectionKey?: number | undefined; DueDay?: number | undefined; StartDay?: number; [other: string]: unknown }

export const nextKey = (plans: readonly Plan[]): number => Math.max(0, ...plans.map(plan => plan.Key)) + 1;
/** How far below the first level a task stands. */
export function depthOf(plans: readonly Plan[], plan: Plan): number {
  let depth = 0;
  for (let above = plan.ParentKey; above !== undefined; above = plans.find(one => one.Key === above)?.ParentKey) depth++;
  return depth;
}
/** The list without a task and without everything under it. */
export function without(plans: readonly Plan[], key: number): Plan[] {
  const gone = new Set([key]);
  /* A task always stands after the one above it. */
  for (const plan of plans) if (plan.ParentKey !== undefined && gone.has(plan.ParentKey)) gone.add(plan.Key);
  return plans.filter(plan => !gone.has(plan.Key));
}
/** The list with a new task under `above`, behind the last one that is there already. */
export function withNew(plans: readonly Plan[], Title: string, above?: number): Plan[] {
  const plan: Plan = { Key: nextKey(plans), Title, ...(above === undefined ? {} : { ParentKey: above }) };
  if (above === undefined) return [...plans, plan];
  const left = new Set(without(plans, above).map(one => one.Key));
  const last = plans.findLastIndex(one => !left.has(one.Key));
  return [...plans.slice(0, last + 1), plan, ...plans.slice(last + 1)];
}
