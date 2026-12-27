/** @jsxImportSource react */
/* Amounts of several currencies below each other, for the pictures. */
import { MoneyText } from '../site/groups/money/samples';
import { MoneyAlone, MoneyInTable, MoneyUnknown } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const money: Example = t => (
  <>
    <h1>{t('المبالغ', 'Amounts')}</h1>
    <Part title={t('في عمود', 'In a column')} wide><MoneyText t={t} /></Part>
    <Part title={t('مع المجاميع', 'With sums')} wide><MoneyInTable t={t} /></Part>
    <Part title={t('داخل النص', 'In a text')} wide><MoneyAlone t={t} /><MoneyUnknown t={t} /></Part>
  </>
);
