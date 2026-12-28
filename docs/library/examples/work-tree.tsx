/** @jsxImportSource react */
/* The tree that people change, for the pictures. */
import { WorkTree } from '../site/groups/work-tree/samples';
import { TreeLoads, TreeOnes, TreeRefuses } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const workTree: Example = t => (
  <>
    <h1>{t('شجرة العمل', 'Work tree')}</h1>
    <Part title={t('نقل واختيار', 'Moving and choosing')}><WorkTree t={t} /></Part>
    <Part title={t('كل عنصر وحده', 'Each node for itself')}><TreeOnes t={t} /></Part>
    <Part title={t('خادم يرفض، وفرع يُحمّل', 'A server that refuses, and a branch that is loaded')}><TreeRefuses t={t} /><TreeLoads t={t} /></Part>
  </>
);
