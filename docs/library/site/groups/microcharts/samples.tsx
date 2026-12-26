/** @jsxImportSource react */
import { formatMoney } from '@lozema/core';
import * as L from '@lozema/react';
import * as Micro from '@lozema/react/microcharts';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/microcharts/microcharts.css';

export const MicroBullet: Sample = () => {
  const reader = L.useReader();
  const format = (value: number) => formatMoney(value * 1000, 'SAR', reader);
  return (
    <>
      <p><Micro.MicroBullet value={84} target={70} max={100} format={format} /></p>
      <p><Micro.MicroBullet value={52} target={70} max={100} format={format} /></p>
    </>
  );
};

export const MicroDelta: Sample = () => (
  <>
    <p><Micro.MicroDelta value={0.12} most={0.2} /></p>
    <p><Micro.MicroDelta value={-0.05} most={0.2} /></p>
    <p><Micro.MicroDelta value={0} most={0.2} /></p>
  </>
);

export const MicroShare: Sample = () => (
  <>
    <p><Micro.MicroShare value={18} of={24} /></p>
    <p><Micro.MicroShare value={24} of={24} /></p>
  </>
);

export const MicroSteps: Sample = ({ t }) => {
  const names = [t('طُلب', 'Ordered'), t('اعتُمد', 'Approved'), t('شُحن', 'Shipped'), t('وصل', 'Arrived')];
  const at = (now: number, state: 'current' | 'late') => names.map((name, index) => ({ name, state: index < now ? 'done' as const : index === now ? state : 'todo' as const }));
  return (
    <>
      <p><Micro.MicroSteps steps={at(2, 'current')} /></p>
      <p><Micro.MicroSteps steps={at(1, 'late')} /></p>
      <p><Micro.MicroSteps steps={at(4, 'current')} /></p>
    </>
  );
};
