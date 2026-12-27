/** @jsxImportSource react */
/* The work calendar in its forms and the time with seconds, for the pictures. */
import { ClockInput, WorkCalendar } from '../site/groups/work-calendar/samples';
import { CalendarInField, CalendarInHijri, CalendarOfTwo, CalendarOfWeeks, ClockPlain } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const workCalendar: Example = t => (
  <>
    <h1>{t('تقويم العمل', 'Work calendar')}</h1>
    <Part title={t('أيام مميزة', 'Special days')}><WorkCalendar t={t} /></Part>
    <Part title={t('أسبوع كامل', 'A whole week')}><CalendarOfWeeks t={t} /></Part>
    <Part title={t('أشهر هجرية', 'Hijri months')}><CalendarInHijri t={t} /></Part>
    <Part title={t('شهران', 'Two months')} wide><CalendarOfTwo t={t} /></Part>
    <Part title={t('في حقل تاريخ', 'In a date field')} wide><CalendarInField t={t} /></Part>
    <Part title={t('الوقت', 'Time')}><ClockInput t={t} /><ClockPlain t={t} /></Part>
  </>
);
