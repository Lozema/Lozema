import type { ListCriteria } from '@lozema/bridge/lists';
import type { DescribedData } from '@lozema/react/metadata';
import { fieldsOf, NOTHING, toAddress, type Asked } from '../Shared/conditions.ts';
import type { ViewsData } from '../Shared/views.ts';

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
export interface Role { RoleId: number; RoleKey: string; RoleName: string; PeopleCount?: number }
/** PeoplePageModel of the server. */
export interface PageData { OwnId: number; AdministratorKey: string; Groups: { Name: string; Rights: Record<string, string> }[]; PasswordRules: { Text: string; Pattern: string }[]; Warehouses?: Record<string, string>; Views?: ViewsData; List?: DescribedData; Form?: DescribedData }

const ASKED = ['DisplayName', 'Username', 'Email', 'RoleNames', 'IsActive', 'HasSecondFactor', 'LastSignIn'];
export const personFields = (list: DescribedData, text: (key: string) => string) =>
  fieldsOf(list, ASKED, { IsActive: { 1: text('Active'), 0: text('Off') }, HasSecondFactor: { true: text('On'), false: text('NotOn') } }, { IsActive: text('Status') });

/** `q` is what stands in the search field, and `asked` is what it means. */
export interface Filters { q: string; asked: Asked; role: string | null; status: string | null }
export const NO_FILTERS: Filters = { q: '', asked: NOTHING, role: null, status: null };
/** Without `asked`, which needs the reader of conditions. */
export function readFilters(address: string): Filters {
  const given = new URLSearchParams(address);
  const [role, status] = [given.get('role'), given.get('status')];
  return { q: given.get('q') ?? '', asked: NOTHING, role: role && /^\d{1,9}$/.test(role) ? role : null, status: status === 'active' || status === 'off' ? status : null };
}
export const writeFilters = ({ q, role, status }: Filters): string => toAddress({ q, role, status });
export function toRequest({ asked, role, status }: Filters): { ContainsText: string; EqualityFilter: Record<string, number>; RoleId: number | null; Criteria?: ListCriteria } {
  const criteria = asked.criteria;
  return { ContainsText: asked.text, EqualityFilter: status ? { IsActive: status === 'active' ? 1 : 0 } : {}, RoleId: role ? Number(role) : null, ...(criteria ? { Criteria: criteria } : {}) };
}

export const sameSet = (a: readonly (string | number)[], b: readonly (string | number)[]): boolean => a.length === b.length && a.every(one => b.includes(one));
export const sameRights = (a: Record<string, boolean>, b: Record<string, boolean>): boolean => sameSet(Object.entries(a).map(String), Object.entries(b).map(String));
