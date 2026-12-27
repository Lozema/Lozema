import type { DescribedData } from '@lozema/react/metadata';
import type { ServiceResponse } from '@serenity-is/corelib';

/** InvitationRow of the server. */
export interface Invitation {
  InvitationId: number;
  Email: string;
  DisplayName: string;
  Language: string;
  ExpiresDate: string;
  State: InvitationState;
  /** One on each line. */
  RoleNames?: string;
  InvitedBy?: string;
  LetterState?: string;
}
/** What the page compares. Their names and what they mean come from `InvitationState` and `LetterState` in C#. */
export type InvitationState = 'pending' | 'expired' | 'accepted' | 'withdrawn';
/** InvitationsPageModel of the server. */
export interface PageData { List: DescribedData; Form: DescribedData }
/** InvitationLinkResponse of the server. */
export interface InvitationLink extends ServiceResponse { InvitationId: number; Link: string; MailIsOn: boolean }

/** One whose time is over can be sent again. */
export const isOpen = (invitation: Invitation): boolean => invitation.State === 'pending' || invitation.State === 'expired';
