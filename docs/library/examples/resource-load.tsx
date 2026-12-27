/** @jsxImportSource react */
/* The work of people over time, for the pictures. */
import { ResourceLoad } from '../site/groups/resource-load/samples';
import { LoadEmpty, LoadLoading, LoadMonths, LoadWeeks } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const resourceLoad: Example = t => (
  <>
    <h1>{t('حمل العمل', 'Load of people')}</h1>
    <Part title={t('تحت مخطط جانت', 'Below the Gantt chart')} wide><ResourceLoad t={t} /></Part>
    <Part title={t('بالأسابيع والأشهر', 'In weeks and in months')} wide><LoadWeeks t={t} /><LoadMonths t={t} /></Part>
    <Part title={t('قبل أن تصل الأرقام', 'Before the numbers come')} wide><LoadLoading t={t} /><LoadEmpty t={t} /></Part>
  </>
);
