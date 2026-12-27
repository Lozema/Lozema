/** @jsxImportSource react */
import * as Trees from '@lozema/react/work-tree';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/advanced-data/advanced-data.css';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/work-tree/work-tree.css';

export const WorkTree: Sample = ({ t }) => {
  const [nodes, setNodes] = useState<readonly Trees.WorkNode[]>([
    { id: 'furniture', text: t('أثاث', 'Furniture'), nodes: [{ id: 'chairs', text: t('كراسي', 'Chairs'), note: '40' }, { id: 'desks', text: t('مكاتب', 'Desks'), note: '12' }] },
    { id: 'lamps', text: t('إضاءة', 'Lamps'), nodes: [{ id: 'desk-lamps', text: t('مصابيح مكتب', 'Desk lamps'), note: '7' }] },
    { id: 'offers', text: t('عروض', 'Offers'), note: '3' },
  ]);
  const [chosen, setChosen] = useState<readonly string[]>(['chairs']);
  return <Trees.WorkTree label={t('التصنيفات', 'Categories')} defaultOpen={['furniture']} nodes={nodes} onMove={move => setNodes(now => Trees.moveNode(now, move))} chosen={chosen} onChosen={setChosen} />;
};
