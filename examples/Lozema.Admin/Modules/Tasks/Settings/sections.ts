import type { ComponentType } from 'react';

/** A part of the settings of the tasks. It gets nothing, reads what it needs and saves by itself. */
export interface SettingSection {
  /** Stands in the address, as in /tasks/settings?part=fields. */
  id: string;
  /** The key of its name, in the texts of its own folder. */
  title: string;
  /** Loaded when somebody opens it for the first time. */
  load: () => Promise<{ default: ComponentType }>;
}

/** In the order of the page. Each part of the module adds its line here and keeps everything else in its own folder. */
export const sections: readonly SettingSection[] = [
  { id: 'workflows', title: 'Site.TaskSettingPage.Workflows', load: () => import('./Workflows.tsx') },
  { id: 'categories', title: 'Site.TaskSettingPage.Categories', load: () => import('./Categories.tsx') },
  { id: 'fields', title: 'Site.TaskSettingPage.Fields', load: () => import('./CompanyFields.tsx') },
  { id: 'days', title: 'Site.WorkDaysForm.Title', load: () => import('../WorkDays/WorkDaysForm.tsx') },
  { id: 'subtasks', title: 'Site.SubtaskRule.Title', load: () => import('../Subtasks/SubtaskRule.tsx') },
  { id: 'company', title: 'Site.TaskCompany.Title', load: () => import('../Notices/CompanySettings.tsx') },
];
