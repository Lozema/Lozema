/** @jsxImportSource react */
import * as Notices from '@lozema/react/notice-list';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/notice-list/notice-list.css';

export const NoticeList: Sample = ({ t }) => {
  const groups: readonly Notices.NoticeGroup[] = [{ id: 'approvals', title: t('الموافقات', 'Approvals') }, { id: 'stock', title: t('المخزون', 'Stock') }];
  const notices: readonly Notices.ShellNotice[] = [
    { id: '4', group: 'approvals', icon: 'check', href: '#orders', time: '2026-12-22T11:40:00Z', unread: true, priority: 'high', text: t('طلبت منى أحمد موافقتك على خصم 15% للطلب 11077', 'Mona Ahmed asks you to approve 15% off order 11077'), actions: [{ id: 'approve:12', text: t('موافقة', 'Approve'), variant: 'main' }, { id: 'reject:12', text: t('رفض', 'Reject'), reason: 'needed' }] },
    { id: '3', group: 'stock', icon: 'box', href: '#products', time: '2026-12-22T10:00:00Z', unread: true, text: t('وصل كرسي المكتب إلى حد التنبيه: المتاح 4', 'The office chair is running low: 4 left') },
    { id: '2', group: 'stock', icon: 'box', href: '#products', time: '2026-12-21T09:00:00Z', text: t('وصل مصباح المكتب إلى حد التنبيه: المتاح 2', 'The desk lamp is running low: 2 left') },
  ];
  /* `await fetch(…)` stands here. The server checks the right and the state again. */
  const act = async (_: Notices.ShellNotice, action: Notices.NoticeAction) => (action.id.startsWith('approve') ? t('تمت الموافقة.', 'Approved.') : t('تم الرفض.', 'Rejected.'));
  return <section className="lz-notices" aria-label={t('الإشعارات', 'Notices')}><Notices.NoticeList notices={notices} groups={groups} onAct={act} /></section>;
};
