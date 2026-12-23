import { toAddress } from '../Shared/days.ts';

export interface Person {
  UserId: number;
  Username: string;
  DisplayName: string;
  Email?: string;
  IsActive: number;
  /** One on each line. */
  RoleNames?: string;
  HasSecondFactor?: boolean;
  LastSignIn?: string;
}
export interface Role { RoleId: number; RoleKey: string; RoleName: string }
/** PeoplePageModel of the server. */
export interface PageData { OwnId: number; AdministratorKey: string; Groups: { Name: string; Rights: Record<string, string> }[] }

export interface Filters { q: string; role: string | null; status: string | null }
export const NO_FILTERS: Filters = { q: '', role: null, status: null };
export function readFilters(address: string): Filters {
  const given = new URLSearchParams(address);
  const [role, status] = [given.get('role'), given.get('status')];
  return { q: given.get('q') ?? '', role: role && /^\d{1,9}$/.test(role) ? role : null, status: status === 'active' || status === 'off' ? status : null };
}
export const writeFilters = (filters: Filters): string => toAddress({ ...filters });
export const toRequest = ({ q, role, status }: Filters): { ContainsText: string; EqualityFilter: Record<string, number>; RoleId: number | null } => ({
  ContainsText: q.trim(),
  EqualityFilter: status ? { IsActive: status === 'active' ? 1 : 0 } : {},
  RoleId: role ? Number(role) : null,
});

export interface PersonForm { Username: string; DisplayName: string; Email: string; Password: string; IsActive: boolean; Roles: number[]; Rights: Record<string, boolean> }
export const NEW_PERSON: PersonForm = { Username: '', DisplayName: '', Email: '', Password: '', IsActive: true, Roles: [], Rights: {} };

export const sameSet = (a: readonly (string | number)[], b: readonly (string | number)[]): boolean => a.length === b.length && a.every(one => b.includes(one));
export const sameRights = (a: Record<string, boolean>, b: Record<string, boolean>): boolean => sameSet(Object.entries(a).map(String), Object.entries(b).map(String));

/** The fields of the account that differ from what is saved. Null when none does. An empty password is no new password. */
export function accountChanges(saved: PersonForm, now: PersonForm, isNew: boolean): Record<string, string | number> | null {
  const changes: Record<string, string | number> = {};
  for (const field of ['Username', 'DisplayName', 'Email'] as const) if (isNew || now[field].trim() !== saved[field]) changes[field] = now[field].trim();
  if (now.Password) changes['Password'] = now.Password;
  if (!isNew && now.IsActive !== saved.IsActive) changes['IsActive'] = now.IsActive ? 1 : 0;
  return Object.keys(changes).length ? changes : null;
}
export const isChanged = (saved: PersonForm, now: PersonForm): boolean =>
  accountChanges(saved, now, false) !== null || !sameSet(saved.Roles, now.Roles) || !sameRights(saved.Rights, now.Rights);
