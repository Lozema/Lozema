import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { ask, say } from '../Shared/page.tsx';

export type State = 'waiting' | 'approved' | 'rejected' | 'changes' | 'withdrawn';
export interface Step {
  ApprovalId: number;
  Position: number;
  UserId: number;
  Name: string;
  PassedName?: string;
  State: State;
  ActorUserId?: number;
  ActorName?: string;
  DecidedDate?: string;
  Comment?: string;
  MayDecide: boolean;
  MayPass: boolean;
}
export interface Approval {
  ApprovalId: number;
  UserId: number;
  UserName: string;
  InsertDate: string;
  Note?: string;
  InOrder: boolean;
  State: State;
  EndedDate?: string;
  SpentDate?: string;
  Steps: Step[];
}
export interface Approvals extends ServiceResponse { Approvals: Approval[]; MayAsk: boolean; StateNames: Record<State, string> }
export interface Waiting { ApprovalId: number; Position: number; Title: string; Address?: string; AskedBy: string; InsertDate: string; Note?: string; ForName?: string }
export interface StandIn { StandInId: number; UserId: number; UserName: string; StandInUserId: number; StandInName: string; FromDate: string; ToDate: string; IsNow: boolean }
export interface People extends ServiceResponse { People: { UserId: number; Name: string }[] }

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.Approvals.${key}`), ...values);
export const TONES = { waiting: 'info', approved: 'success', rejected: 'danger', changes: 'warning', withdrawn: 'neutral' } as const satisfies Record<State, string>;
/** As the lists of people want them. */
export const choices = async (service: string, request: object): Promise<{ value: string; text: string }[]> =>
  (await ask<People>(`Approvals/Approval/${service}`, request)).People.map(one => ({ value: String(one.UserId), text: one.Name }));
