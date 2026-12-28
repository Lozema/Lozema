import { changedValues, type FormValues } from '@lozema/react/smart-form';
import { trimmed } from '../Shared/forms.ts';
import { sameRights, sameSet } from './people.ts';

/** `Account` has the fields of `UserForm` in C#. The rest has controls and services of its own. */
export interface PersonForm { Account: FormValues; Password: string; IsActive: boolean; Roles: number[]; Warehouses: number[]; Rights: Record<string, boolean> }
export const NEW_PERSON: PersonForm = { Account: {}, Password: '', IsActive: true, Roles: [], Warehouses: [], Rights: {} };

/** The fields of the account that differ from what is saved. Null when none does. An empty password is no new password. */
export function accountChanges(saved: PersonForm, now: PersonForm, isNew: boolean): Record<string, unknown> | null {
  const account = trimmed(now.Account);
  const changes = isNew ? account : changedValues(saved.Account, account);
  if (now.Password) changes['Password'] = now.Password;
  if (!isNew && now.IsActive !== saved.IsActive) changes['IsActive'] = now.IsActive ? 1 : 0;
  return Object.keys(changes).length ? changes : null;
}
export const isChanged = (saved: PersonForm, now: PersonForm): boolean =>
  accountChanges(saved, now, false) !== null || !sameSet(saved.Roles, now.Roles) || !sameSet(saved.Warehouses, now.Warehouses) || !sameRights(saved.Rights, now.Rights);
