/** @jsxImportSource react */
/* The quick view, closed and open, for the pictures. */
import { useEffect, useRef } from 'react';
import { QuickView } from '../site/groups/quick-view/samples';
import type { Example } from './main';
import { Part } from './Part';

function Opened({ t }: { t: Parameters<Example>[0] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.querySelector('button')?.click(); }, []);
  return <div ref={box}><QuickView t={t} /></div>;
}
export const quickView: Example = t => (
  <>
    <h1>{t('العرض السريع', 'Quick view')}</h1>
    <Part title={t('مغلق', 'Closed')}><QuickView t={t} /></Part>
    <Part title={t('مفتوح', 'Open')}><Opened t={t} /></Part>
  </>
);
