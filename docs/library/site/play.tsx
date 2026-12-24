/** @jsxImportSource react */
/* One of each, for the components whose example in samples.tsx shows several beside each other. The playground changes this one. */
import { formatMoney } from '@lozema/core';
import * as L from '@lozema/react';
import * as Charts from '@lozema/react/charts';
import * as Content from '@lozema/react/content';
import { useState } from 'react';
import type { Sample } from './samples';

export const Button: Sample = ({ t }) => <L.Button variant="main">{t('حفظ', 'Save')}</L.Button>;

export const IconButton: Sample = ({ t }) => <L.IconButton icon="bell" label={t('الإشعارات', 'Notices')} />;

export const Field: Sample = ({ t }) => <L.Field label={t('الاسم', 'Name')} hint={t('كما في السجل التجاري', 'As in the trade register')}><L.TextInput /></L.Field>;

export const TextInput: Sample = ({ t }) => <L.Field label={t('الاسم', 'Name')}><L.TextInput defaultValue={t('شركة النور', 'Al Noor')} /></L.Field>;

export const Checkbox: Sample = ({ t }) => {
  const [isOn, setOn] = useState(true);
  return <L.Checkbox label={t('إرسال الفاتورة بالبريد', 'Send the invoice by mail')} checked={isOn} onChange={setOn} />;
};

export const DateText: Sample = () => <p><L.DateText value="2026-12-22" /></p>;

export const Badge: Sample = ({ t }) => <L.Badge tone="success">{t('مشحون', 'Shipped')}</L.Badge>;

export const StatusDot: Sample = ({ t }) => <L.StatusDot tone="success">{t('متصل', 'Online')}</L.StatusDot>;

export const Callout: Sample = ({ t }) => <L.Callout tone="danger" title={t('تعذر الحفظ', 'Could not save')}>{t('سجل آخر يحمل الرقم نفسه.', 'Another record has the same number.')}</L.Callout>;

export const ProgressBar: Sample = ({ t }) => <L.ProgressBar label={t('رفع الملفات', 'Uploading files')} value={0.45} />;

export const Spinner: Sample = () => <L.Spinner />;

export const Skeleton: Sample = () => <L.Skeleton />;

export const EmptyState: Sample = ({ t }) => <L.EmptyState kind="noData" action={<L.Button icon="plus">{t('إضافة عميل', 'Add customer')}</L.Button>} />;

export const Card: Sample = ({ t }) => <Content.Card title={t('العميل', 'Customer')} footer={<L.Button size="sm">{t('إرسال رسالة', 'Send a message')}</L.Button>}>{t('شركة النور للتجارة', 'Al Noor Trading')}</Content.Card>;

export const Avatar: Sample = ({ t }) => <Content.Avatar name={t('سارة أحمد', 'Sara Ahmed')} alone />;

export const Person: Sample = ({ t }) => <Content.Person name={t('سارة أحمد', 'Sara Ahmed')} detail={t('مبيعات', 'Sales')} />;

export const ValueChange: Sample = ({ t }) => <p><L.ValueChange before={t('مسودة', 'Draft')} after={t('متاح', 'On sale')} /></p>;

export const KpiTile: Sample = ({ t }) => {
  const reader = L.useReader();
  return <Charts.KpiTile label={t('المبيعات', 'Sales')} value={formatMoney(125_000, 'SAR', reader)} change={0.12} note={t('عن الشهر السابق', 'against last month')} trend={[3, 5, 4, 7, 8]} />;
};

export const Sparkline: Sample = () => <p><bdi className="lz-num">125</bdi> <Charts.Sparkline values={[3, 5, 4, 7, 8]} /></p>;

export const Meter: Sample = ({ t }) => <Charts.Meter label={t('مساحة الملفات', 'File storage')} value={84} max={100} limits={{ near: 80, past: 95 }} />;
