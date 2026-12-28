/** @jsxImportSource react */
/* Filters as small charts, for the pictures. */
import { VisualFilterBar } from '../site/groups/visual-filters/samples';
import { VisualChosen, VisualFailed } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const visualFilters: Example = t => (
  <>
    <h1>{t('فلاتر كرسوم', 'Filters as charts')}</h1>
    <Part title={t('ثلاثة فلاتر كرسوم', 'Three filters as charts')} wide><VisualFilterBar t={t} /></Part>
    <Part title={t('قيمة مختارة في كل رسم', 'A value chosen in each chart')} wide><VisualChosen t={t} /></Part>
    <Part title={t('لم تصل الأرقام', 'The numbers did not come')} wide><VisualFailed t={t} /></Part>
  </>
);
