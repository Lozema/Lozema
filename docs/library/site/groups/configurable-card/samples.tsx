/** @jsxImportSource react */
import * as Cards from '@lozema/react/configurable-card';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/work-calendar/work-calendar.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/calendar-parts/calendar-parts.css';

export const ConfigurableCard: Sample = ({ t }) => {
  /* These come from your server as JSON, such as from a module. */
  const cards = [
    { id: 'open', kind: 'figure', title: t('طلبات مفتوحة', 'Open orders'), href: '#orders', value: 18450, currency: 'SAR', change: 0.12, note: t('عن الأسبوع الماضي', 'than last week'), trend: [12, 14, 11, 15, 18] },
    { id: 'late', kind: 'list', title: t('طلبات متأخرة', 'Late orders'), href: '#orders-late', items: [
      { title: '1042', text: t('مكتبة النور', 'Al-Noor bookshop'), href: '#order-1042', value: t('يومان', '2 days'), tone: 'warning' },
      { title: '1038', text: t('مدرسة الأمل', 'Al-Amal school'), href: '#order-1038', value: t('أسبوع', 'A week'), tone: 'danger' },
    ] },
  ];
  return <div className="lz-cards">{cards.map(({ id, ...card }) => <Cards.ConfigurableCard key={id} card={card} level={3} />)}</div>;
};
