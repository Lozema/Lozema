import type { ServiceResponse } from '@serenity-is/corelib';

/** CheckItem of the server. */
export interface CheckItem { ItemId: number; ChecklistId: number; Title: string; IsRequired: boolean; AssigneeId?: number; AssigneeName?: string; DueDate?: string; DoneDate?: string | undefined; DoneBy?: string; Version: number }
export interface Checklist { ChecklistId: number; Name: string; Version: number; Items: CheckItem[] }
export interface Lists extends ServiceResponse { Checklists: Checklist[]; MayEdit: boolean }
export interface ReadyList { TemplateId: number; Name: string; IsShared: boolean; Version: number; OwnerId: number; OwnerName?: string; MayChange: boolean; Items: { Title: string; IsRequired: boolean }[] }

export const LONGEST_NAME = 100;
