import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';
import type { Plan } from './plans.ts';

export interface Template {
  TemplateId: number;
  Kind: 'task' | 'project';
  Name: string;
  Note?: string;
  IsShared: boolean;
  /** False for one that was taken from tasks which its owner may not show to others. */
  MayShare: boolean;
  OwnerId: number;
  OwnerName: string;
  /** How many tasks it makes. */
  Tasks: number;
  Version: number;
  MayEdit: boolean;
}
export interface PlannedPart { Key: number; Name: string; DueDay?: number }
export interface Content { Tasks?: Plan[]; Project?: { Sections: PlannedPart[]; Milestones: PlannedPart[]; Tasks: Plan[]; [other: string]: unknown } }

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TemplatePage.${key}`), ...values);
export const field = (name: string): string => say(`Db.Tasks.TaskTemplate.${name}`);
