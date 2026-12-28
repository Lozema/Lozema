import type { ComponentType } from 'react';
import type { Task } from '../client.ts';
import type { OpenTask } from './task.ts';

export interface PartProps {
  task: OpenTask;
  /** Reads the task again, after this part changed something that the rest of the page shows. What is typed stays. */
  reload: () => void;
}

/** A tab of the task, beside "Overview". In the classic layout it is a section of the page. */
export interface TaskPart {
  /** Stands in the address, as in /tasks/1042#activity. */
  id: string;
  /** The key of its name, in the texts of its own folder. */
  title: string;
  count?: (task: Task) => number | undefined;
  /** Loaded when somebody looks at it for the first time. */
  load: () => Promise<{ default: ComponentType<PartProps> }>;
}

/** In the order of the page. Each part of the module adds its line here and keeps everything else in its own folder. */
export const parts: readonly TaskPart[] = [
  { id: 'time', title: 'Site.TaskTime.Tab', load: () => import('../Time/TaskTime.tsx') },
  { id: 'subtasks', title: 'Site.TaskSubtasks.Title', count: task => task.Subtasks, load: () => import('../Subtasks/Subtasks.tsx') },
  { id: 'checklists', title: 'Site.TaskChecklists.Title', load: () => import('../Checklists/Checklists.tsx') },
  { id: 'dependencies', title: 'Site.TaskDependencies.Title', load: () => import('../Dependencies/Dependencies.tsx') },
  { id: 'recurrence', title: 'Site.TaskRecurrence.Title', load: () => import('../Recurrence/Recurrence.tsx') },
  { id: 'comments', title: 'Site.TaskComments.Comments', load: () => import('../Comments/TaskComments.tsx') },
  { id: 'files', title: 'Site.TaskFiles.Files', load: () => import('../Files/TaskFiles.tsx') },
  { id: 'approvals', title: 'Site.Approvals.Title', load: () => import('../Approvals/ApprovalsPart.tsx') },
  { id: 'reminders', title: 'Site.TaskReminders.Title', load: () => import('../Reminders/Reminders.tsx') },
  { id: 'fields', title: 'Site.OwnFieldPage.Title', load: () => import('../Fields/TaskFields.tsx') },
  { id: 'records', title: 'Site.TaskPage.Records', load: () => import('../Records/RelatedRecords.tsx') },
  { id: 'activity', title: 'Site.TaskPage.Activity', load: () => import('./Activity.tsx') },
];
