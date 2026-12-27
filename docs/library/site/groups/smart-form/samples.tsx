/** @jsxImportSource react */
import * as L from '@lozema/react';
import { showToast } from '@lozema/react';
import * as Smart from '@lozema/react/smart-form';
import type { Sample } from '../../samples';

export const SmartForm: Sample = ({ t }) => {
  /* Your page asks the server for this. */
  const description: Smart.DescribedData = {
    version: 1, key: 'Shop.Product',
    fields: [
      { name: 'Name', label: t('الاسم', 'Name'), kind: 'text', section: t('الأساسيات', 'Basics'), required: true, longest: 40 },
      { name: 'City', label: t('المخزن', 'Warehouse'), kind: 'choice', section: t('الأساسيات', 'Basics'), required: true },
      { name: 'Price', label: t('السعر', 'Price'), kind: 'number', section: t('الأساسيات', 'Basics'), hint: t('بالريال، مع الضريبة', 'In riyals, with tax'), least: 0, most: 9999, decimals: 2 },
      { name: 'Since', label: t('يُباع منذ', 'Sold since'), kind: 'date', section: t('الأساسيات', 'Basics') },
      { name: 'Online', label: t('يظهر في المتجر', 'Shown in the shop'), kind: 'yesNo', section: t('المتجر', 'Shop') },
      { name: 'Code', label: t('الرمز', 'Code'), kind: 'text', section: t('المتجر', 'Shop'), readOnly: true },
      { name: 'Text', label: t('الوصف', 'Description'), kind: 'longText', section: t('المتجر', 'Shop'), longest: 200 },
    ],
  };
  const form = Smart.useSmartForm(description, { Name: t('كرسي مكتب', 'Office chair'), City: 'riyadh', Price: 350, Since: '2026-11-02', Online: true, Code: 'CH-1042', Text: null });
  const save = () => {
    if (!form.check()) return;
    /* Send form.values here, and give what the server refuses to form.refuse. */
    form.reset(form.values);
    showToast(t('حُفظ المنتج', 'The product is saved'));
  };
  return (
    <>
      <L.ErrorSummary errors={form.errors} attempt={form.attempt} />
      <Smart.SmartForm {...form.props} choices={{ City: [{ value: 'riyadh', text: t('الرياض', 'Riyadh') }, { value: 'jeddah', text: t('جدة', 'Jeddah') }] }} />
      <L.SaveBar dirty={form.dirty} onSave={save} onDiscard={() => form.reset()} />
    </>
  );
};
