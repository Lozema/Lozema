/** @jsxImportSource react */
import * as Days from '@lozema/react/calendar-parts';
import type * as Events from '@lozema/react/event-calendar';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/work-calendar/work-calendar.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/calendar-parts/calendar-parts.css';

export const DateStrip: Sample = ({ t }) => {
  const [days, setDays] = useState<readonly string[]>(['2026-12-22']);
  return (
    <Days.DateStrip
      label={t('يوم التسليم', 'Day of delivery')} value={days} onChange={setDays}
      closed={day => (new Date(day).getUTCDay() === 5 ? t('لا تسليم يوم الجمعة', 'No deliveries on Fridays') : false)}
      kinds={[{ id: 'busy', text: t('زحام متوقع', 'Busy day'), tone: 'warning' }]}
      marks={[{ from: '2026-12-22', to: '2026-12-23', kind: 'busy', text: t('زحام آخر الشهر', 'Rush at the end of the month') }]}
    />
  );
};

export const CalendarCard: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-22');
  const [month, setMonth] = useState('2026-12');
  const stored: readonly Events.CalendarEvent[] = [
    { id: 'count', title: t('جرد المخزن', 'Count the stock'), start: '2026-12-22', end: '2026-12-23', tone: 'warning' },
    { id: 'call', title: t('مكالمة المورد', 'Call the supplier'), start: '2026-12-22T07:00:00Z', end: '2026-12-22T08:00:00Z', tone: 'info' },
    { id: 'team', title: t('اجتماع الفريق', 'Team meeting'), start: '2026-12-22T11:30:00Z', end: '2026-12-22T12:00:00Z' },
    { id: 'offer', title: t('آخر موعد للعرض', 'The offer is due'), start: '2026-12-29', tone: 'danger' },
    { id: 'tax', title: t('تقديم الإقرار الضريبي', 'File the tax return'), start: '2027-01-14', tone: 'danger' },
  ];
  /* A page asks its server for the month here. */
  const events = stored.filter(event => event.start.startsWith(month));
  return <Days.CalendarCard title={t('مواعيدي', 'My events')} events={events} day={day} onDayChange={setDay} onPeriod={({ from }) => setMonth(from.slice(0, 7))} />;
};
