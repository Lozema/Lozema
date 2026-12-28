/** @jsxImportSource react */
/* The frame around different charts, for the pictures. */
import { ChartFrame } from '../site/groups/chart-frame/samples';
import { FrameLevels, FrameLine, FrameLoading } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const chartFrame: Example = t => (
  <>
    <h1>{t('إطار الرسم', 'Chart frame')}</h1>
    <Part title={t('مع مستويات', 'With levels')} wide><ChartFrame t={t} /><FrameLevels t={t} /></Part>
    <Part title={t('مع أدوات، وأثناء التحميل', 'With tools, and while loading')} wide><FrameLine t={t} /><FrameLoading t={t} /></Part>
  </>
);
