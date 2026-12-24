/** @jsxImportSource react */
/* Each pattern in the frame of an application. The frame is not part of the shown code. */
import type { ComponentType } from 'react';
import { chooseLanguage, Frame, type PageId, type Words } from '../shell/Frame';
import { AccountPage } from './AccountPage';
import { AuditPage } from './AuditPage';
import { Dashboard } from './Dashboard';
import { DashboardEditor } from './DashboardEditor';
import { JobsPage } from './JobsPage';
import { ListPage } from './ListPage';
import type { PatternProps } from './PageState';
import { RecordPage } from './RecordPage';
import { ReportPage } from './ReportPage';
import { RolesPage } from './RolesPage';
import { SecondFactorPage } from './SecondFactorPage';
import { SettingsPage } from './SettingsPage';
import { SignInPage } from './SignInPage';
import { SplitView } from './SplitView';
import { TextsPage } from './TextsPage';
import { UsersPage } from './UsersPage';

const inFrame = <Props extends PatternProps>(Pattern: ComponentType<Props>, current: PageId) => {
  /* Another state is another visit. */
  const Page = (props: Props) => <Frame t={props.t} current={current}><Pattern key={props.state} {...props} /></Frame>;
  return Page;
};

export const DashboardPattern = inFrame(Dashboard, 'dashboard');
export const ListPattern = inFrame(ListPage, 'orders');
export const RecordPattern = inFrame(RecordPage, 'products');
export const SplitViewPattern = inFrame(SplitView, 'orders');
export const SettingsPattern = inFrame(SettingsPage, 'settings');
export const UsersPattern = inFrame(UsersPage, 'users');
export const RolesPattern = inFrame(RolesPage, 'roles');
export const TextsPattern = inFrame(TextsPage, 'texts');
export const AuditPattern = inFrame(AuditPage, 'audit');
export const SignInPattern = ({ t }: { t: Words }) => <SignInPage t={t} onLanguage={() => chooseLanguage(t('en', 'ar'))} />;
export const SecondFactorPattern = inFrame(SecondFactorPage, 'account');
export const AccountPattern = inFrame(AccountPage, 'account');
export const ReportPattern = inFrame(ReportPage, 'reports');
export const DashboardEditorPattern = inFrame(DashboardEditor, 'dashboard');
export const JobsPattern = inFrame(JobsPage, 'jobs');
