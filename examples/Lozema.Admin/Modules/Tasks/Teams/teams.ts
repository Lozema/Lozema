import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';

export interface TeamMember { UserId: number; IsLead: boolean; Name?: string }
/** A row of the server's TeamRow. */
export interface Team {
  TeamId: number;
  ArabicName: string;
  EnglishName?: string;
  Note?: string;
  IsActive: number;
  Version: number;
  MemberCount: number;
  /** As far as the reader sees them. */
  OpenTasks: number;
  ProjectCount: number;
  /** Only in the answer for one team. */
  Members?: TeamMember[];
}
export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TeamPage.${key}`), ...values);
export const field = (name: string): string => say(`Db.Tasks.Team.${name}`);
