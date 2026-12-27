/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as Content from '@lozema/react/content';
import * as Quick from '@lozema/react/quick-view';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/quick-view/quick-view.css';

export const QuickView: Sample = ({ t }) => {
  const [isApproved, setApproved] = useState(false);
  const mona = t('منى علي', 'Mona Ali');
  const order = (): Quick.QuickRecord => ({
    title: t('الطلب 11077', 'Order 11077'), summary: t('22 ديسمبر، المتجر', '22 December, shop'), href: '#order-11077',
    status: <L.Badge tone={isApproved ? 'success' : 'warning'}>{isApproved ? t('موافق عليه', 'Approved') : t('ينتظر', 'Waiting')}</L.Badge>,
    groups: [{ facts: [{ label: t('المبلغ', 'Amount'), value: t('1,250.00 ر.س', '1,250.00 SAR') }, { label: t('المنتجات', 'Products'), value: '3' }] }],
    related: [{ id: 'customer', text: mona, detail: t('العميل', 'Customer') }],
    actions: isApproved ? [] : [{ id: 'approve:11077', text: t('موافقة', 'Approve'), variant: 'main' }],
  });
  const customer: Quick.QuickRecord = {
    title: mona, summary: t('عميلة منذ 2021', 'Customer since 2021'), href: '#customer', image: <Content.Avatar name={mona} />,
    groups: [{ title: t('للتواصل', 'Contact'), facts: [{ label: t('الهاتف', 'Phone'), value: '+966 50 123 4567', ltr: true }, { label: t('المدينة', 'City'), value: t('الرياض', 'Riyadh') }] }],
  };
  /* `await fetch(…)` stands here. The server says what this person may see and do. */
  const load = async (id: string) => (id === 'customer' ? customer : order());
  const act = async () => { setApproved(true); return t('تمت الموافقة.', 'Approved.'); };
  return <div>{t('آخر طلب:', 'Latest order:')} <Quick.QuickView record="11077" href="#order-11077" load={load} onAct={act}>{t('الطلب 11077', 'Order 11077')}</Quick.QuickView></div>;
};
