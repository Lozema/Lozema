import { addDays, fromMoment, type Weekday } from '@lozema/core';
import type { ListResponse, ServiceResponse } from '@serenity-is/corelib';
import { ask, pageData, reader, zone } from '../Shared/page.tsx';
import type { ViewsData } from '../Shared/views.ts';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type State = 'backlog' | 'todo' | 'active' | 'review' | 'waiting' | 'blocked' | 'done' | 'cancelled';
export type Priority = 'urgent' | 'high' | 'normal' | 'low' | 'none';
export type Visibility = 'private' | 'people' | 'team' | 'project' | 'company';

/** A row of the server's TaskRow. What a person may not see is missing. */
export interface Task {
  TaskId: number;
  Title: string;
  /** Only in the answer for one task. */
  Description?: string;
  Kind: string;
  ProjectId?: number;
  ProjectName?: string;
  ProjectCode?: string;
  SectionId?: number;
  SectionName?: string;
  MilestoneId?: number;
  MilestoneName?: string;
  ParentId?: number;
  ParentTitle?: string;
  CategoryId?: number;
  CategoryArabicName?: string;
  CategoryEnglishName?: string;
  StatusId: number;
  StatusArabicName: string;
  StatusEnglishName?: string;
  StatusTone: Tone;
  State: State;
  Priority: Priority;
  Visibility: Visibility;
  OwnerId: number;
  OwnerName: string;
  AssigneeId?: number;
  AssigneeName?: string;
  TeamId?: number;
  TeamArabicName?: string;
  TeamEnglishName?: string;
  /** A day, the same for every reader. */
  StartDate?: string;
  StartTime?: string;
  DueDate?: string;
  /** With it the task is due at a moment, `DueAt`. */
  DueTime?: string;
  DueAt?: string;
  TimeZone?: string;
  EstimatedMinutes?: number;
  Progress: number;
  CompletedDate?: string;
  ArchivedDate?: string;
  Version: number;
  CreatorName?: string;
  InsertDate?: string;
  LastChanged: string;
  Subtasks: number;
  SubtasksDone: number;
  IsFavorite: boolean;
  IsMuted: boolean;
  SeenAt?: string;
  MyPlace?: number;
  AssigneeIds?: number[];
  ReviewerIds?: number[];
  FollowerIds?: number[];
  Tags?: string[];
  MayEdit?: boolean;
}

export interface WorkflowStatus { StatusId: number; ArabicName: string; EnglishName?: string; Category: State; Tone: Tone; IsDefault: boolean; NeedsApproval: boolean }
export interface Workflow { WorkflowId: number; ArabicName: string; EnglishName?: string; IsDefault: boolean; OnlyListed: boolean; Statuses: WorkflowStatus[]; Steps: { FromStatusId: number; ToStatusId: number; Needs: string[] }[] }
export type Right = 'Create' | 'EditOwn' | 'EditTeam' | 'EditProject' | 'Assign' | 'Archive' | 'Restore' | 'Delete' | 'Export' | 'Projects' | 'Teams' | 'Settings' | 'All' | 'TaskTimeReview' | 'TaskTimeCorrect' | 'TaskTimeWorkload';

/** TaskViewModel of the server. */
export interface SearchWord { Id: string; Text: string; Other: string }
export interface TaskView {
  Views: ViewsData;
  Search: { Name: SearchWord; Takes: SearchWord[]; IsFree: boolean }[];
  Facts: Record<string, string>;
  Projects: { Id: number; Name: string; Code: string }[];
}

/** TaskPageModel of the server. */
export interface TaskPage {
  Me: number;
  Priorities: Record<Priority, string>;
  Kinds: Record<string, string>;
  Visibilities: Record<Visibility, string>;
  Workflows: Workflow[];
  /** The day on which the week of the company begins. Sunday is 0. */
  FirstDay: Weekday;
  Rights: Right[];
  /** Only on the list, the board and the archive. */
  View?: TaskView;
}
/* A page of another module has data of its own, and that for the tasks beside it, see Records/_RecordTasks.cshtml. */
const beside = document.getElementById('task-data');
export const page: TaskPage = beside ? (JSON.parse(beside.textContent) as TaskPage) : pageData<TaskPage>();

/* Reminders come at the hour where the person is, so the server hears once when their device is in another zone, see TaskNotices.ZoneOf. */
const ZONE = `tasks-zone-${page.Me}`;
try {
  if (localStorage.getItem(ZONE) !== zone) void ask('Tasks/Notice/See', { TimeZone: zone }).then(() => localStorage.setItem(ZONE, zone), () => { /* The next page says it again. */ });
} catch { /* Without a storage the zone of the company holds. */ }

/** Only hides what would be refused. The server decides. */
export const may = (right: Right): boolean => page.Rights.includes(right);

export interface TaskFilter {
  Scope?: 'assigned' | 'created' | 'delegated' | 'watching' | 'reviewing' | 'teams' | 'favorites' | 'seen';
  Due?: 'overdue' | 'today' | 'tomorrow' | 'week' | 'upcoming' | 'none';
  Open?: boolean;
  Archived?: boolean;
  TopOnly?: boolean;
  PersonId?: number;
  Tags?: string[];
  RecordType?: string;
  RecordId?: string;
  /** The tasks behind a report, behind one of its numbers, or behind one number of one row, see Reports/TaskReports.cs. */
  Report?: { Key: string; By?: string; From?: string; To?: string; Measure?: string; Row?: string };
  /** What was typed into the search field, with its conditions. */
  Query?: string;
}
export interface TaskListRequest { Filter?: TaskFilter; EqualityFilter?: Record<string, unknown>; ContainsText?: string; Sort?: string[]; Skip?: number; Take?: number }
export interface TaskListResponse extends ListResponse<Task> { People: Record<string, string>; HasMore?: boolean }
export interface Failure { TaskId: number; Title?: string; ErrorCode: string; Message: string }
export interface Person { UserId: number; Name: string }

export const listTasks = (request: TaskListRequest): Promise<TaskListResponse> => ask('Tasks/Task/List', { ...request, TimeZone: zone }, false);

/** Writes the same into each of the tasks. The answer names those that did not change. `null` empties a field. */
export const changeTasks = async (ids: readonly number[], entity: { [Field in keyof Task]?: Task[Field] | null }): Promise<Failure[]> =>
  (await ask<ServiceResponse & { Failed: Failure[] }>('Tasks/Task/UpdateMany', { TaskIds: ids, Entity: entity })).Failed;
/** Asks the person first where a rule about subtasks wants it. False: nothing may change. */
export const agreed = (ids: readonly number[], statusId?: number | null): Promise<boolean> => import('./Subtasks/beforeDone.tsx').then(part => part.default(ids, statusId));
export const archiveTasks = async (ids: readonly number[]): Promise<Failure[]> => (await ask<ServiceResponse & { Failed: Failure[] }>('Tasks/Task/Archive', { TaskIds: ids })).Failed;
export const deleteTasks = async (ids: readonly number[]): Promise<Failure[]> => (await ask<ServiceResponse & { Failed: Failure[] }>('Tasks/Task/Delete', { TaskIds: ids })).Failed;
export const restoreTasks = async (ids: readonly number[]): Promise<Failure[]> => (await ask<ServiceResponse & { Failed: Failure[] }>('Tasks/Task/Restore', { TaskIds: ids })).Failed;

let people: Promise<Person[]> | undefined;
/** Everybody a task can be given to. Asked once for each page. */
export const everybody = (): Promise<Person[]> => {
  people ??= ask<ServiceResponse & { People: Person[] }>('Tasks/Task/People', {}, false).then(answer => answer.People);
  /* The next one asks again. */
  people.catch(() => { people = undefined; });
  return people;
};

/** What a page knows already about a task that somebody wants to add. */
export interface NewTask { Title?: string; DueDate?: string; /** With it goes the zone of the clock. */ DueTime?: string; TimeZone?: string; ProjectId?: number; StatusId?: number; ParentId?: number; AssigneeId?: number; SectionId?: number; MilestoneId?: number; Records?: { RecordType: string; RecordId: string }[] }
/** Opens the small form over the page, see Quick/quickTask.tsx. */
export const newTask = (detail: NewTask = {}): void => { document.dispatchEvent(new CustomEvent('tasks:new', { detail })); };
/** Runs after a task was added with that form. Returns what ends it. */
export const onNewTask = (run: (id: number) => void): (() => void) => {
  const listener = (event: Event) => run((event as CustomEvent<{ TaskId: number }>).detail.TaskId);
  document.addEventListener('tasks:created', listener);
  return () => document.removeEventListener('tasks:created', listener);
};

/** The name in the language of the reader, or the Arabic one. */
export const nameOf = (one: { ArabicName: string; EnglishName?: string }): string => (reader.language === 'en' && one.EnglishName) || one.ArabicName;
export const statusName = (task: Task): string => (reader.language === 'en' && task.StatusEnglishName) || task.StatusArabicName;
export const isOpen = (task: Task): boolean => task.State !== 'done' && task.State !== 'cancelled';

export const todayHere = (): string => fromMoment(new Date().toISOString(), zone).date;
/** The day on which it is due for this reader. */
export const dueDay = (task: Task): string | null => (task.DueAt ? fromMoment(task.DueAt, zone).date : task.DueDate?.slice(0, 10) ?? null);
/** The hour, for a task that has one. */
export const dueHour = (task: Task): string | null => (task.DueAt ? fromMoment(task.DueAt, zone).time : null);
export const isOverdue = (task: Task): boolean => isOpen(task) && (task.DueAt ? Date.parse(task.DueAt) < Date.now() : Boolean(task.DueDate) && task.DueDate!.slice(0, 10) < todayHere());

export type Period = 'Overdue' | 'Today' | 'Tomorrow' | 'Week' | 'Upcoming' | 'NoDate';
/** The same borders as TaskDue on the server. Here each task has one place, the first that fits. */
export function periodOf(task: Task, today = todayHere()): Period {
  const day = dueDay(task);
  if (!day) return 'NoDate';
  if (isOverdue(task)) return 'Overdue';
  if (day <= today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  return day <= addDays(today, 6) ? 'Week' : 'Upcoming';
}

export const workflowOf = (task: Pick<Task, 'StatusId'>) => page.Workflows.find(one => one.Statuses.some(status => status.StatusId === task.StatusId));
/** Where the task can go from its status. What a step needs first, the server says when it is missing. */
export function nextStatuses(task: Pick<Task, 'StatusId'>): WorkflowStatus[] {
  const workflow = workflowOf(task);
  if (!workflow) return [];
  const steps = new Set(workflow.Steps.filter(step => step.FromStatusId === task.StatusId).map(step => step.ToStatusId));
  return workflow.Statuses.filter(status => status.StatusId !== task.StatusId && (!workflow.OnlyListed || steps.has(status.StatusId)));
}
/** The status that the round button beside a task leads to: completed, or open again. */
export const turnedStatus = (task: Task): WorkflowStatus | undefined => {
  const next = nextStatuses(task);
  return isOpen(task) ? next.find(status => status.Category === 'done') : next.find(status => status.IsDefault) ?? next.find(status => status.Category !== 'done' && status.Category !== 'cancelled');
};
