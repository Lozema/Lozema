/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import * as L from '@lozema/react';
import * as Content from '@lozema/react/content';
import * as Parts from '@lozema/react/page-parts';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/page-parts/page-parts.css';

export const Carousel: Sample = ({ t }) => {
  const reader = L.useReader();
  const products = [
    { id: 'desk', name: t('مكتب بلوط', 'Oak desk'), stock: 12 }, { id: 'chair', name: t('كرسي مكتب', 'Office chair'), stock: 48 },
    { id: 'lamp', name: t('مصباح قراءة', 'Reading lamp'), stock: 3 }, { id: 'shelf', name: t('رف كتب', 'Book shelf'), stock: 20 },
    { id: 'bin', name: t('سلة ورق', 'Paper bin'), stock: 75 }, { id: 'board', name: t('لوح كتابة', 'White board'), stock: 9 },
  ];
  return <Parts.Carousel label={t('وصل حديثًا', 'New arrivals')} items={products.map(({ id, name, stock }) => ({ id, content: <Content.Card title={name}>{t('المتاح', 'In stock')}: <bdi className="lz-num">{formatNumber(stock, reader)}</bdi></Content.Card> }))} />;
};

export const WaitDialog: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('استيراد المنتجات', 'Import the products')}</L.Button>
      <Parts.WaitDialog open={isOpen} title={t('استيراد المنتجات', 'Importing the products')} step={t('الملف 3 من 12', 'File 3 of 12')} value={3} max={12} onCancel={() => setOpen(false)}>{t('ما استُورد قبل الإلغاء يبقى محفوظًا.', 'What was imported before you cancel stays saved.')}</Parts.WaitDialog>
    </>
  );
};

export const FigureTag: Sample = ({ t }) => (
  <Parts.FigureTag label={t('طلبات متأخرة', 'Late orders')} value={3} tone="danger" icon="clock">
    <ul><li>{t('11042، متأخر يومين', '11042, two days late')}</li><li>{t('11051، متأخر يومًا', '11051, one day late')}</li><li>{t('11060، متأخر ساعات', '11060, some hours late')}</li></ul>
  </Parts.FigureTag>
);
