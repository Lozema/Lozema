import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';

export type FieldKind = 'text' | 'number' | 'date' | 'choice' | 'person' | 'yesno';
export interface FieldChoice { ChoiceId?: number; ArabicName: string; EnglishName?: string }
/** TaskField of the server. */
export interface OwnField {
  FieldId: number;
  /** Missing for a field of the company. */
  ProjectId?: number;
  Kind: FieldKind;
  ArabicName: string;
  EnglishName?: string;
  IsActive: boolean;
  Version: number;
  Choices: FieldChoice[];
}
export type FieldsAnswer = ServiceResponse & { Fields: OwnField[]; SavedId?: number };
export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.OwnFieldPage.${key}`), ...values);
