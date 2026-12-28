/** @jsxImportSource react */
import { LozemaProvider } from '@lozema/react';
import { EventCalendar, type CalendarChange, type CalendarEvent, type CalendarView, type Period } from '@lozema/react/event-calendar';
import { useState } from 'react';
import type { Example } from './main';

type Words = Parameters<Example>[0];
const eventsOf = (t: Words): CalendarEvent[] => [
  { id: 'a', title: t('تسليم الطلب 1042', 'Deliver order 1042'), start: '2026-12-22T07:00:00Z', end: '2026-12-22T08:30:00Z', tone: 'info', detail: t('مخزن القاهرة', 'Cairo warehouse'), href: '#order-1042' },
  { id: 'b', title: t('اتصال بالمورد', 'Call the supplier'), start: '2026-12-22T07:30:00Z', end: '2026-12-22T08:00:00Z', tone: 'neutral' },
  { id: 'c', title: t('استلام شحنة Haly', 'Receive the Haly shipment'), start: '2026-12-22T10:00:00Z', tone: 'success' },
  { id: 'd', title: t('سداد فاتورة متأخرة', 'Pay a late invoice'), start: '2026-12-22', tone: 'danger' },
  { id: 'e', title: t('جرد المخزن', 'Count the stock'), start: '2026-12-23', end: '2026-12-25', tone: 'warning' },
  /* From the evening until the next morning. */
  { id: 'f', title: t('نقل إلى الإسكندرية', 'Drive to Alexandria'), start: '2026-12-24T20:00:00Z', end: '2026-12-25T04:00:00Z', tone: 'info' },
  { id: 'g', title: 'Haly Red launch', start: '2026-12-03T09:00:00Z', end: '2026-12-03T10:00:00Z', tone: 'neutral' },
  { id: 'h', title: t('مراجعة الأسعار', 'Review the prices'), start: '2027-01-05T09:00:00Z', tone: 'neutral' },
];

function Calendar({ t, start, events, busy = false }: { t: Words; start: CalendarView; events: CalendarEvent[]; busy?: boolean }) {
  const [view, setView] = useState(start);
  const [date, setDate] = useState('2026-12-22');
  const [period, setPeriod] = useState<Period | null>(null);
  return (
    <LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ now: '2026-12-22T08:15:00Z', timeZone: 'Africa/Cairo', weekStart: 6 }}>
      <h1>{t('مواعيد التسليم', 'Dates of delivery')}</h1>
      <EventCalendar label={t('التسليم', 'Deliveries')} events={events} view={view} onViewChange={setView} date={date} onDateChange={setDate} onPeriod={setPeriod} busy={busy} />
      <output data-period={period ? `${period.from} ${period.to}` : ''} />
    </LozemaProvider>
  );
}
export const eventCalendar: Example = t => <Calendar t={t} start="month" events={eventsOf(t)} />;
export const eventWeek: Example = t => <Calendar t={t} start="week" events={eventsOf(t)} />;
export const eventDay: Example = t => <Calendar t={t} start="day" events={eventsOf(t)} />;
export const eventList: Example = t => <Calendar t={t} start="agenda" events={eventsOf(t)} />;
export const eventCalendarEmpty: Example = t => <Calendar t={t} start="agenda" events={[]} busy />;

const HOLIDAY = '2026-12-24';
const note = ({ id }: CalendarEvent, t: Words) => (id === 'b' ? <p>{t('ليس لك تغييره', 'Not yours to change')}</p> : null);
const noteOf = (day: string, t: Words) => (day === HOLIDAY ? <span data-off className="lz-muted">{t('إجازة', 'Holiday')}</span> : [5, 6].includes(new Date(day).getUTCDay()) ? <span data-off className="lz-sr">{t('يوم عطلة', 'Day off')}</span> : null);
function Editable({ t, start }: { t: Words; start: CalendarView }) {
  const [events, setEvents] = useState(() => eventsOf(t).map(event => (event.id === 'd' ? { ...event, sign: { icon: 'alert' as const, text: t('متأخر', 'Overdue') } } : event.id === 'b' || event.id === 'g' ? { ...event, fixed: true } : event)));
  const [view, setView] = useState(start);
  const [date, setDate] = useState('2026-12-22');
  const [said, setSaid] = useState('');
  const move = ({ event, start: from, end }: CalendarChange) => {
    setSaid(`${event.id} ${from} ${end ?? '-'}`);
    setEvents(now => now.map(one => (one.id === event.id ? { ...one, start: from, end } : one)));
    if (view === 'month' && from.slice(0, 7) !== date.slice(0, 7)) setDate(from.slice(0, 10));
  };
  return (
    <>
      <h1>{t('تخطيط التسليم', 'Plan the deliveries')}</h1>
      <EventCalendar label={t('التسليم', 'Deliveries')} events={events} view={view} onViewChange={setView} date={date} onDateChange={setDate} onChange={move} onAdd={({ start: from }) => setSaid(`new ${from}`)} more={event => note(event, t)}
        dayNote={day => noteOf(day, t)} />
      <output data-said={said} />
    </>
  );
}
const inCairo = (t: Words, start: CalendarView) => <LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ now: '2026-12-22T08:15:00Z', timeZone: 'Africa/Cairo', weekStart: 6 }}><Editable t={t} start={start} /></LozemaProvider>;
export const eventEdit: Example = t => inCairo(t, 'month');
export const eventEditWeek: Example = t => inCairo(t, 'week');
