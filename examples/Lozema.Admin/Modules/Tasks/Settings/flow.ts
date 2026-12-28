import type { State, Tone, Workflow } from '../client.ts';

/* A workflow while somebody writes it. A status is named by its key, because a new one has no number yet. */
export type Reopening = 'anyone' | 'managers' | 'nobody';
export interface FlowStatus { StatusId?: number; Key: string; ArabicName: string; EnglishName: string; Category: State; Tone: Tone; IsDefault: boolean; NeedsApproval: boolean }
/** What a step from one status to another asks for. */
export interface Rule { From: string; To: string; Needs: string[] }
export interface Flow {
  ArabicName: string;
  EnglishName: string;
  Reopen: Reopening;
  OnlyListed: boolean;
  Statuses: FlowStatus[];
  /** Only with `OnlyListed`: for each status those that may follow it. */
  Next: Record<string, string[]>;
  Rules: Rule[];
}
export type StoredWorkflow = Workflow & { Version: number; Reopen?: Reopening };

/** What a step can ask for, by the names in the table of tasks. */
export const NEEDS = ['AssigneeId', 'ReviewerIds', 'Description', 'StartDate', 'DueDate', 'EstimatedMinutes', 'CategoryId', 'TeamId', 'Tags'] as const;
export const MOST_STATUSES = 30;
const isFinished = (state: State) => state === 'done' || state === 'cancelled';

export function flowOf(from: StoredWorkflow, isCopy = false): Flow {
  const key = (id: number) => String(id);
  const next: Record<string, string[]> = {};
  if (from.OnlyListed) for (const step of from.Steps) (next[key(step.FromStatusId)] ??= []).push(key(step.ToStatusId));
  return {
    ArabicName: isCopy ? '' : from.ArabicName, EnglishName: isCopy ? '' : from.EnglishName ?? '', Reopen: from.Reopen ?? 'anyone', OnlyListed: from.OnlyListed, Next: next,
    Statuses: from.Statuses.map(one => ({ ...(isCopy ? {} : { StatusId: one.StatusId }), Key: key(one.StatusId), ArabicName: one.ArabicName, EnglishName: one.EnglishName ?? '', Category: one.Category, Tone: one.Tone, IsDefault: one.IsDefault, NeedsApproval: one.NeedsApproval })),
    Rules: from.Steps.filter(step => step.Needs.length).map(step => ({ From: key(step.FromStatusId), To: key(step.ToStatusId), Needs: step.Needs })),
  };
}

/** The new status stands before the finished ones, where work usually goes on. */
export function withStatus(flow: Flow, key: string): Flow {
  const at = flow.Statuses.findIndex(one => isFinished(one.Category));
  const status: FlowStatus = { Key: key, ArabicName: '', EnglishName: '', Category: 'active', Tone: 'info', IsDefault: false, NeedsApproval: false };
  return { ...flow, Statuses: flow.Statuses.toSpliced(at < 0 ? flow.Statuses.length : at, 0, status) };
}

/** Its steps go with it. */
export const withoutStatus = (flow: Flow, key: string): Flow => ({
  ...flow,
  Statuses: flow.Statuses.filter(one => one.Key !== key),
  Next: Object.fromEntries(Object.entries(flow.Next).filter(([from]) => from !== key).map(([from, to]) => [from, to.filter(one => one !== key)])),
  Rules: flow.Rules.filter(rule => rule.From !== key && rule.To !== key),
});

/** A rule about a step that is not allowed says nothing, so its step is allowed too. */
const stepsOf = (flow: Flow): Rule[] => [
  ...flow.Rules,
  ...(flow.OnlyListed ? Object.entries(flow.Next).flatMap(([From, to]) => to.map(To => ({ From, To, Needs: [] as string[] }))).filter(step => !flow.Rules.some(rule => rule.From === step.From && rule.To === step.To)) : []),
];
export const entityOf = (flow: Flow) => ({ ArabicName: flow.ArabicName, EnglishName: flow.EnglishName, Reopen: flow.Reopen, OnlyListed: flow.OnlyListed, Statuses: flow.Statuses, Steps: stepsOf(flow) });

/** As the server chooses without a word: the first of the same meaning. */
export const inPlaceOf = <One extends { Category: State; IsDefault: boolean }>(old: { Category: State }, all: readonly One[]): One => all.find(one => one.Category === old.Category) ?? all.find(one => one.IsDefault) ?? all[0]!;

export type FlowFault = { what: 'name' } | { what: 'statusName'; key: string } | { what: 'sameName'; key: string; name: string } | { what: 'done' } | { what: 'open' } | { what: 'rule'; at: number } | { what: 'ruleTwice'; at: number };
/** What the server would refuse, all of it at once. */
export function faultsOf(flow: Flow): FlowFault[] {
  const faults: FlowFault[] = [];
  if (!flow.ArabicName.trim()) faults.push({ what: 'name' });
  const names = new Set<string>();
  for (const { Key: key, ArabicName: written } of flow.Statuses) {
    const name = written.trim();
    if (!name) faults.push({ what: 'statusName', key });
    else if (names.has(name)) faults.push({ what: 'sameName', key, name });
    names.add(name);
  }
  if (!flow.Statuses.some(one => one.Category === 'done')) faults.push({ what: 'done' });
  if (!flow.Statuses.some(one => one.IsDefault && !isFinished(one.Category))) faults.push({ what: 'open' });
  const steps = new Set<string>();
  flow.Rules.forEach((rule, at) => {
    const step = `${rule.From}>${rule.To}`;
    if (!rule.From || !rule.To || rule.From === rule.To || !rule.Needs.length) faults.push({ what: 'rule', at });
    else if (steps.has(step)) faults.push({ what: 'ruleTwice', at });
    steps.add(step);
  });
  return faults;
}
