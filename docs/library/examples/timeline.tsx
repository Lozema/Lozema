/** @jsxImportSource react */
/* The timeline in its shapes, for the pictures. */
import { Timeline } from '../site/groups/timeline/samples';
import { TimelineBeside, TimelineKinds, TimelineMonth, TimelineOneList } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const timeline: Example = t => (
  <>
    <h1>{t('الخط الزمني', 'Timeline')}</h1>
    <Part title={t('سجل يُبحث فيه', 'A history to search')}><Timeline t={t} /></Part>
    <Part title={t('خطوات بجانب بعضها', 'Steps beside each other')}><TimelineBeside t={t} /></Part>
    <Part title={t('بالشهر', 'By month')}><TimelineMonth t={t} /></Part>
    <Part title={t('بالنوع', 'By kind')}><TimelineKinds t={t} /></Part>
    <Part title={t('قائمة واحدة', 'One list')}><TimelineOneList t={t} /></Part>
  </>
);
