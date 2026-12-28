import type { ViewsData } from '../../Shared/views.ts';
import type { IconName } from '@lozema/core';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { ask } from '../../Shared/page.tsx';
import type { Priority } from '../client.ts';
import type { TaskRecord } from '../Page/task.ts';
import type { FieldKind } from '../Fields/ownFields.ts';

export type ProjectStatus = 'planned' | 'active' | 'paused' | 'done' | 'cancelled';
export type ProjectVisibility = 'personal' | 'private' | 'team' | 'company';
export type ProjectRole = 'manager' | 'member' | 'viewer';

export interface ProjectPart { Id?: number; Name: string; DueDate?: string | null; CompletedDate?: string | null }
export interface ProjectMember { UserId: number; Role: ProjectRole; Name?: string }
export interface ProjectTeam { TeamId: number; Role: ProjectRole; Name?: string }

/** A row of the server's ProjectRow. The counts hold only the tasks that the reader sees. */
export interface Project {
  ProjectId: number;
  Code: string;
  Name: string;
  /** With the lists below only in the answer for one project. */
  Description?: string;
  FolderId?: number;
  FolderName?: string;
  WorkflowId: number;
  WorkflowArabicName?: string;
  OwnerId: number;
  OwnerName: string;
  ManagerId?: number;
  ManagerName?: string;
  Visibility: ProjectVisibility;
  Status: ProjectStatus;
  Priority: Priority;
  StartDate?: string;
  TargetDate?: string;
  CompletedDate?: string;
  EstimatedMinutes?: number;
  ProgressBy: 'tasks' | 'manual';
  Progress: number;
  Color: number;
  Icon: IconName;
  ArchivedDate?: string;
  Version: number;
  /** Only in a list. */
  Tasks?: number;
  TasksDone?: number;
  TasksOverdue?: number;
  TasksMinutes?: number;
  Members?: ProjectMember[];
  Teams?: ProjectTeam[];
  Sections?: ProjectPart[];
  Milestones?: ProjectPart[];
  Tags?: string[];
}
export interface OpenProject extends ServiceResponse { Entity: Project; MayManage: boolean; MayAddTasks: boolean; MayReadChanges: boolean; Records: TaskRecord[]; RecordedMinutes: number }
export interface Folder { FolderId: number; Name: string; Projects: number }

export type RecordType = 'Sales.Order' | 'Sales.Product';
/** ProjectWords of the server. */
interface ProjectWords {
  ProjectId?: number;
  Statuses: Record<ProjectStatus, string>;
  Visibilities: Record<ProjectVisibility, string>;
  Roles: Record<ProjectRole, string>;
  FieldKinds: Record<FieldKind, string>;
  Measures: Record<Project['ProgressBy'], string>;
  /** What RecordChoice.tsx can look up. */
  RecordTypes: RecordType[];
  /** Only for the list. */
  Views?: ViewsData;
}
export const words = JSON.parse(document.getElementById('project-data')!.textContent!) as ProjectWords;

export const STATUS_TONES = { planned: 'neutral', active: 'info', paused: 'warning', done: 'success', cancelled: 'neutral' } as const;
export const ICONS: readonly IconName[] = ['list', 'box', 'cart', 'star', 'chart', 'users', 'globe', 'phone', 'mail', 'key', 'pin', 'calendar', 'gear', 'image', 'shield', 'palette', 'book', 'home'];
export const COLORS = [1, 2, 3, 4, 5] as const;

export const addressOf = (id: number): string => resolveUrl(`~/tasks/projects/${id}`);
/** The part that is done, between 0 and 1, by the measure of the project. Null when it has no tasks to count. */
export const progressOf = (project: Project, tasks = project.Tasks ?? 0, done = project.TasksDone ?? 0): number | null =>
  project.ProgressBy === 'manual' ? project.Progress / 100 : tasks ? done / tasks : null;
export const isLate = (project: Project, today: string): boolean => Boolean(project.TargetDate) && project.TargetDate!.slice(0, 10) < today && project.Status !== 'done' && project.Status !== 'cancelled';

const inFolders = async (action: string, request: object) => (await ask<ServiceResponse & { Folders: Folder[] }>(`Tasks/ProjectFolder/${action}`, request)).Folders;
export const folders = {
  list: () => inFolders('List', {}),
  save: (Name: string, FolderId?: number) => inFolders('Save', { Name, ...(FolderId ? { FolderId } : {}) }),
  remove: (FolderId: number) => inFolders('Delete', { FolderId }),
  order: (FolderIds: number[]) => inFolders('Sort', { FolderIds }),
};
export const openProject = (ProjectId: number): Promise<OpenProject> => ask('Tasks/Project/Retrieve', { ProjectId });

/** A code from the first letters of a Latin name, as a suggestion. Nothing for an Arabic one, because codes are Latin. */
export function codeFrom(name: string): string {
  const parts = name.toUpperCase().match(/[A-Z][A-Z0-9]*/g) ?? [];
  const code = parts.length > 1 ? parts.map(part => part[0]).join('') : (parts[0] ?? '');
  return code.length < 2 ? '' : code.slice(0, 5);
}
