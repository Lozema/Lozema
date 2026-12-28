/** @jsxImportSource react */
/* A chart that people put together, for the pictures. */
import { ChartExplorer } from '../site/groups/chart-explorer/samples';
import { ExplorerDivided, ExplorerFailed, ExplorerInstead } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const chartExplorer: Example = t => (
  <>
    <h1>{t('مستكشف الرسوم', 'Chart explorer')}</h1>
    <Part title={t('الشكل الأنسب', 'The kind that suits')} wide><ChartExplorer t={t} /></Part>
    <Part title={t('مقسّمة مرتين', 'Divided twice')} wide><ExplorerDivided t={t} /></Part>
    <Part title={t('شكل محفوظ لم يعد يناسب', 'A saved kind that no longer suits')} wide><ExplorerInstead t={t} /></Part>
    <Part title={t('لم تصل الأرقام', 'The numbers did not come')} wide><ExplorerFailed t={t} /></Part>
  </>
);
