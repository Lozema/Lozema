/** @jsxImportSource react */
/* Charts that people choose from, for the pictures. */
import { ChartChoice } from '../site/groups/chart-choice/samples';
import { ChoiceLine, ChoiceMade, ChoiceParts, ChoiceRows } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const chartChoice: Example = t => (
  <>
    <h1>{t('الاختيار من الرسوم', 'Choosing in charts')}</h1>
    <Part title={t('رسمان يتبع كل منهما الآخر', 'Two charts that follow each other')} wide><ChartChoice t={t} /></Part>
    <Part title={t('شهران مختاران', 'Two months chosen')} wide><ChoiceMade t={t} /></Part>
    <Part title={t('من خط الزمن', 'In a line')} wide><ChoiceLine t={t} /></Part>
    <Part title={t('من أعمدة أفقية', 'In bars')} wide><ChoiceRows t={t} /></Part>
    <Part title={t('من حلقة', 'In a donut')} wide><ChoiceParts t={t} /></Part>
  </>
);
