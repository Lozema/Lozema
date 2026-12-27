/** @jsxImportSource react */
/* Lists from what the server says about them, for the pictures. */
import { SmartCards, SmartFilters, SmartList, SmartTable } from '../site/groups/smart-data/samples';
import { SmartListGrouped, SmartTableFailed, SmartTableNothing, SmartTablePartial, SmartTableView } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const smartData: Example = t => (
  <>
    <h1>{t('القوائم الذكية', 'Smart lists')}</h1>
    <Part title={t('جدول من وصف الخادم', 'A table from what the server says')} wide><SmartTable t={t} /></Part>
    <Part title={t('عرض محفوظ', 'A saved view')} wide><SmartTableView t={t} /></Part>
    <Part title={t('عرض ناقص', 'A view that is not complete')} wide><SmartTablePartial t={t} /></Part>
    <Part title={t('لا نتائج', 'Nothing found')} wide><SmartTableNothing t={t} /></Part>
    <Part title={t('لم تصل السجلات', 'The records did not come')} wide><SmartTableFailed t={t} /></Part>
    <Part title={t('قائمة', 'A list')} wide><SmartList t={t} /></Part>
    <Part title={t('قائمة مجمّعة', 'A list in groups')} wide><SmartListGrouped t={t} /></Part>
    <Part title={t('تصفية يتبعها رقم', 'Filters and a figure that follows')} wide><SmartFilters t={t} /></Part>
    <Part title={t('بطاقات', 'Cards')} wide><SmartCards t={t} /></Part>
  </>
);
