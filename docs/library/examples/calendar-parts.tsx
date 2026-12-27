/** @jsxImportSource react */
/* Days in one row and a month in a card, for the pictures. */
import { CalendarCard, DateStrip } from '../site/groups/calendar-parts/samples';
import { CalendarCardBusy, CalendarCardFree, DateStripClosed, DateStripDays, DateStripPeriod } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const calendarParts: Example = t => (
  <>
    <h1>{t('أجزاء التقويم', 'Parts of a calendar')}</h1>
    <Part title={t('شريط الأيام', 'Date strip')} wide><DateStrip t={t} /><DateStripDays t={t} /></Part>
    <Part title={t('فترة، وأيام مغلقة', 'A period, and closed days')} wide><DateStripPeriod t={t} /><DateStripClosed t={t} /></Part>
    <Part title={t('بطاقة تقويم', 'Calendar card')} wide><CalendarCard t={t} /></Part>
    <Part title={t('بلا مواعيد، وأثناء التحميل', 'Without events, and while they load')} wide><CalendarCardFree t={t} /><CalendarCardBusy t={t} /></Part>
  </>
);
