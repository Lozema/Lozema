/** @jsxImportSource react */
/* The charts of one line in a table and beside each other, for the pictures. */
import { MicroBullet, MicroDelta, MicroShare, MicroSteps } from '../site/groups/microcharts/samples';
import { MicroTable } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const microcharts: Example = t => (
  <>
    <h1>{t('رسوم الخلية', 'Charts for a cell')}</h1>
    <Part title={t('في جدول', 'In a table')} wide><MicroTable t={t} /></Part>
    <Part title={t('كل واحد وحده', 'Each alone')}><MicroBullet t={t} /><MicroDelta t={t} /><MicroShare t={t} /><MicroSteps t={t} /></Part>
  </>
);
