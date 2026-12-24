import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { reader, say } from '../../Shared/page.tsx';

export interface Condition { Field: string; Values: string[]; Not: boolean }
export interface Step { Kind: string; UserIds: number[]; Roles: string[]; State?: string | null; Priority?: string | null; Days?: number | null; Text?: string | null; InOrder: boolean }
export interface Wish { Name: string; Trigger: string; Days?: number | null; Conditions: Condition[]; Actions: Step[]; IsOn: boolean }
export interface Rule extends Wish {
  RuleId: number;
  OwnerName: string;
  /** Why the server turned it off. */
  StopReason?: string;
  Version: number;
  LastRunDate?: string;
  LastRunState?: string;
  Runs: number;
  MayEdit: boolean;
  MayStop: boolean;
}
export type Named = Record<string, string>;
export interface Names { Triggers: Named; Actions: Named; Roles: Named; States: Named; RunStates: Named; Stops: Named }
export interface Rules extends ServiceResponse { Rules: Rule[]; Names: Names }
export interface Run { RunId: number; TaskId: number; Title: string; State: string; Message?: string; InsertDate: string }

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskRulesPage.${key}`), ...values);
export const comma = reader.language === 'ar' ? '، ' : ', ';
export const RUN_TONES: Record<string, 'info' | 'success' | 'danger' | 'neutral'> = { waiting: 'info', done: 'success', failed: 'danger', skipped: 'neutral' };

export const noStep = (Kind: string): Step => ({ Kind, UserIds: [], Roles: [], InOrder: false });
export const noRule: Wish = { Name: '', Trigger: '', Conditions: [], Actions: [noStep('notice')], IsOn: true };

/** Only what the server takes: a stored rule also holds facts about itself, and an unused field may still hold a value. */
export const wishOf = (rule: Wish): Wish => ({
  Name: rule.Name, Trigger: rule.Trigger, Days: rule.Trigger === 'dueSoon' ? rule.Days ?? null : null, IsOn: rule.IsOn,
  Conditions: rule.Conditions.map(({ Field, Values, Not }) => ({ Field, Values, Not })),
  Actions: rule.Actions.map(({ Kind, UserIds, Roles, State, Priority, Days, Text, InOrder }) => {
    const has = NEEDS[Kind] ?? [];
    return {
      Kind, UserIds: has.includes('people') || has.includes('person') ? UserIds : [], Roles: has.includes('people') || has.includes('person') ? Roles : [], State: has.includes('state') ? State ?? null : null,
      Priority: has.includes('priority') ? Priority ?? null : null, Days: has.includes('days') ? Days ?? null : null, Text: has.includes('text') ? Text ?? null : null, InOrder: has.includes('order') && InOrder,
    };
  }),
});

type Need = 'person' | 'people' | 'state' | 'priority' | 'days' | 'text' | 'order';
/** Which fields each action shows. */
export const NEEDS: Record<string, readonly Need[]> = {
  assign: ['person'], status: ['state'], priority: ['priority'], due: ['days'], follow: ['people'], task: ['text', 'person', 'days'], subtask: ['text', 'person', 'days'], comment: ['text'], notice: ['people', 'text'], approval: ['people', 'text', 'order'],
};
/** The name of the text of an action. */
export const TEXTS: Record<string, string> = { task: 'TaskTitle', subtask: 'TaskTitle', comment: 'Comment', notice: 'Notice', approval: 'Note' };
