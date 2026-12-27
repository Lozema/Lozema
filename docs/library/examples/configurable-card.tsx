/** @jsxImportSource react */
/* Cards from a description, for the pictures. */
import { ConfigurableCard } from '../site/groups/configurable-card/samples';
import { ConfigurableCardCalendar, ConfigurableCardChart, ConfigurableCardError, ConfigurableCardTable, ConfigurableCardTimeline } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const configurableCard: Example = t => (
  <>
    <h1>{t('بطاقات من وصف', 'Cards from a description')}</h1>
    <Part title={t('رقم وقائمة', 'A figure and a list')} wide><ConfigurableCard t={t} /></Part>
    <Part title={t('جدول', 'A table')} wide><ConfigurableCardTable t={t} /></Part>
    <Part title={t('رسم', 'A chart')} wide><ConfigurableCardChart t={t} /></Part>
    <Part title={t('تقويم', 'A calendar')} wide><ConfigurableCardCalendar t={t} /></Part>
    <Part title={t('خط زمني', 'A timeline')} wide><ConfigurableCardTimeline t={t} /></Part>
    <Part title={t('وصف خاطئ', 'A wrong description')} wide><ConfigurableCardError t={t} /></Part>
  </>
);
