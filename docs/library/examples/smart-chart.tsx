/** @jsxImportSource react */
/* A chart from what the server says about a list, for the pictures. */
import { SmartChart } from '../site/groups/smart-chart/samples';
import { SmartChartMoney, SmartChartTable, SmartChartTime } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const smartChart: Example = t => (
  <>
    <h1>{t('الرسم الذكي', 'Smart chart')}</h1>
    <Part title={t('وحده', 'Alone')} wide><SmartChart t={t} /></Part>
    <Part title={t('فوق جدوله', 'Above its table')} wide><SmartChartTable t={t} /></Part>
    <Part title={t('متوسط بالعملة', 'An average with its currency')} wide><SmartChartMoney t={t} /></Part>
    <Part title={t('بالشهر والحالة', 'By month and state')} wide><SmartChartTime t={t} /></Part>
  </>
);
