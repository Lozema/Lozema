/** @jsxImportSource react */
import * as Times from '@lozema/react/timeline';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/timeline/timeline.css';

export const Timeline: Sample = ({ t }) => {
  const kinds: readonly Times.TimelineKind[] = [{ id: 'state', text: t('الحالة', 'State'), icon: 'refresh' }, { id: 'price', text: t('السعر', 'Price'), icon: 'edit' }, { id: 'mail', text: t('الرسائل', 'Messages'), icon: 'mail' }];
  const all: readonly Times.TimelineEntry[] = [
    { id: '5', kind: 'mail', time: '2026-12-22T09:21:00Z', text: t('أُرسلت رسالة الشحن إلى العميل', 'The customer was told about the shipping') },
    { id: '4', kind: 'state', time: '2026-12-22T09:20:00Z', actor: t('سارة أحمد', 'Sara Ahmed'), text: t('شحنت سارة أحمد الطلب', 'Sara Ahmed shipped the order') },
    { id: '3', kind: 'price', time: '2026-12-21T14:05:00Z', actor: t('محمد علي', 'Mohamed Ali'), text: t('خفّض محمد علي السعر', 'Mohamed Ali lowered the price'), detail: <p className="lz-muted">{t('من 1,250.00 إلى 1,100.00 ج.م', 'From 1,250.00 to 1,100.00 EGP')}</p> },
    { id: '2', kind: 'state', time: '2026-12-20T08:00:00Z', text: t('تأكد الدفع', 'The payment was confirmed') },
    { id: '1', kind: 'state', time: '2026-12-20T07:42:00Z', actor: t('سارة أحمد', 'Sara Ahmed'), text: t('أنشأت سارة أحمد الطلب', 'Sara Ahmed made the order') },
  ];
  const [query, setQuery] = useState<Times.TimelineQuery>({ search: '', kinds: [], period: null });
  /* The server does this in an application, and reads the period with `DateRule`. */
  const found = all.filter(one => String(one.text).toLowerCase().includes(query.search.trim().toLowerCase()) && (!query.kinds.length || query.kinds.includes(one.kind ?? '')));
  return <Times.Timeline label={t('سجل الطلب 11077', 'History of order 11077')} entries={found} kinds={kinds} total={found.length} query={query} onQuery={setQuery} placeholder={t('نص الحدث', 'Text of the event')} />;
};
