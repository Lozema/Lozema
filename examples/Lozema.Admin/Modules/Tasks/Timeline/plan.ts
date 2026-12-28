import type { ServiceResponse } from '@serenity-is/corelib';
import type { DaysOff } from '../Calendar/events.ts';
import type { Priority, State, Tone } from '../client.ts';
import type { LinkKind } from '../Dependencies/Dependencies.tsx';

/** TimelineTask of the server. All dates are days. */
export interface Line {
  TaskId: number;
  ParentId?: number;
  Level: number;
  HasSubtasks: boolean;
  SectionId?: number;
  Title: string;
  Kind: string;
  StatusName: string;
  StatusTone: Tone;
  State: State;
  Priority: Priority;
  AssigneeId?: number;
  AssigneeName?: string;
  StartDate?: string;
  DueDate?: string;
  Progress: number;
  IsOverdue: boolean;
  BaselineStart?: string;
  BaselineDue?: string;
  Version: number;
  MayEdit: boolean;
}
export interface Link { DependencyId: number; BeforeId: number; TaskId: number; Kind: LinkKind; LagDays: number }
export interface Part { Id: number; Name: string; DueDate?: string; CompletedDate?: string }
export interface PlanAnswer extends ServiceResponse { Tasks: Line[]; TotalCount: number; Links: Link[]; Sections: Part[]; Milestones: Part[]; First?: string; Last?: string; Today: string; DaysOff: DaysOff; MayManage: boolean }
export interface Change { TaskId: number; Title: string; Version: number; OldStart?: string; OldDue?: string; StartDate?: string; DueDate?: string; IsWished: boolean; Stays: boolean; IsTooEarly: boolean }
export interface PreviewAnswer extends ServiceResponse { Changes: Change[]; Hidden: number }
export interface Baseline { BaselineId: number; Name: string; InsertDate: string; InsertUserName?: string }

/** The first and the last day of something. A task with one date stands on this day. */
export interface Span { first: string; last: string }
const day = (value: string | undefined) => value?.slice(0, 10);
export const spanOf = (start: string | undefined, due: string | undefined): Span | null => { const [first, last] = [day(start ?? due), day(due ?? start)]; return first && last ? { first, last } : null; };

/** The dates to store for a new span. A task with a start alone, or only a due date, keeps it that way as long as it stands on one day. */
export const datesOf = (task: Pick<Line, 'StartDate' | 'DueDate'>, { first, last }: Span): { StartDate: string | null; DueDate: string | null } =>
  first === last && !(task.StartDate && task.DueDate) ? (task.StartDate ? { StartDate: first, DueDate: null } : { StartDate: null, DueDate: last }) : { StartDate: first, DueDate: last };

export type Row =
  | { kind: 'group'; id: string; name: string; count: number; isClosed: boolean }
  | { kind: 'milestone'; id: string; part: Part; level: number }
  | { kind: 'task'; id: string; task: Line; level: number; isClosed: boolean };

/** Every line that can be seen: the milestones, then section by section. `closed` names groups and tasks whose lines are folded away. */
export function rowsOf(tasks: readonly Line[], sections: readonly Part[], milestones: readonly Part[], closed: ReadonlySet<string>, words: { milestones: string; noSection: string }): Row[] {
  const rows: Row[] = [];
  const dated = milestones.filter(part => part.DueDate);
  if (dated.length) {
    const isClosed = closed.has('milestones');
    rows.push({ kind: 'group', id: 'milestones', name: words.milestones, count: dated.length, isClosed });
    if (!isClosed) rows.push(...dated.map(part => ({ kind: 'milestone' as const, id: `m${part.Id}`, part, level: 2 })));
  }
  const names = new Map(sections.map(part => [part.Id, part.Name]));
  const counts = new Map<number, number>();
  for (const { SectionId = 0 } of tasks) counts.set(SectionId, (counts.get(SectionId) ?? 0) + 1);
  const hasGroups = names.size > 0;
  const hidden = new Set<number>();
  let section: number | undefined;
  for (const task of tasks) {
    const own = task.SectionId ?? 0;
    const group = `s${own}`;
    if (hasGroups && own !== section) rows.push({ kind: 'group', id: group, name: names.get(own) ?? words.noSection, count: counts.get(own)!, isClosed: closed.has(group) });
    section = own;
    if (hasGroups && closed.has(group)) continue;
    if (task.ParentId !== undefined && (hidden.has(task.ParentId) || closed.has(String(task.ParentId)))) {
      hidden.add(task.TaskId);
      continue;
    }
    rows.push({ kind: 'task', id: String(task.TaskId), task, level: task.Level + (hasGroups ? 1 : 0), isClosed: closed.has(String(task.TaskId)) });
  }
  return rows;
}
