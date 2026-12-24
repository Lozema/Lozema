/** @jsxImportSource react */
/* A form that the server describes from a C# class, drawn by the free widgets of the framework. */
import { Button, Callout, showToast, Skeleton } from '@lozema/react';
import { useEffect, useRef, useState } from 'react';
import { loadFramework, type Framework, type PropertyGridWidget } from '../framework';
import type { Words } from './Frame';

const statuses = [['active', 'متاح', 'Available'], ['paused', 'موقوف', 'Paused'], ['draft', 'مسودة', 'Draft']] as const;

/* What the server sends for the class ProductForm. */
const itemsOf = (t: Words, S: Framework) => {
  const StatusEditor = class extends S.ComboboxEditor {
    constructor(props: unknown) {
      super(props);
      this.items = statuses.map(([id, ar, en]) => ({ id, text: t(ar, en) }));
    }
  };
  const tab = t('عام', 'General');
  const main = { tab, category: t('بيانات المنتج', 'Product details') };
  const stock = { tab, category: t('المخزون', 'Stock'), collapsible: true };
  return [
    { ...main, name: 'Name', title: t('اسم المنتج', 'Product name'), editorType: 'String', required: true, maxLength: 80 },
    { ...main, name: 'Code', title: t('الرمز', 'Code'), editorType: 'String', readOnly: true, hint: t('يظهر في الفاتورة ولا يتغير بعد الحفظ', 'Shown on the invoice, fixed after saving') },
    { ...main, name: 'Status', title: t('الحالة', 'Status'), editorType: StatusEditor, required: true },
    { ...main, name: 'Price', title: t('السعر', 'Price'), editorType: 'Decimal', required: true, editorParams: { minValue: '0', maxValue: '999999.99' } },
    { ...stock, name: 'Quantity', title: t('الكمية', 'Quantity'), editorType: 'Integer' },
    { ...stock, name: 'Tracked', title: t('تنبيه عند النقص', 'Warn when low'), editorType: 'Boolean' },
    { ...stock, name: 'Lowest', title: t('أقل كمية', 'Lowest quantity'), editorType: 'Integer', required: true, visibleWhen: [{ field: 'Tracked' }] },
    { tab: t('الشحن', 'Shipping'), category: t('الطرد', 'Parcel'), name: 'Weight', title: t('الوزن بالكيلو', 'Weight in kg'), editorType: 'Decimal' },
  ];
};

export function ServerForm({ t }: { t: Words }) {
  const place = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const made = useRef<{ fields: PropertyGridWidget; check: () => boolean } | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const words = useRef(t);
  useEffect(() => { words.current = t; });
  const language = t('ar', 'en') as 'ar' | 'en';
  useEffect(() => {
    let isHere = true;
    const holder = place.current!;
    loadFramework(language).then(S => {
      if (!isHere) return;
      const say = words.current;
      Object.assign(S.Culture, { dateOrder: 'dmy', dateFormat: 'dd/MM/yyyy', dateSeparator: '/' });
      S.addLocalText({
        'Validation.Required': say('اكتب قيمة في هذا الحقل', 'Fill in this field'),
        'Validation.Decimal': say('اكتب رقمًا', 'Enter a number'),
        'Validation.Integer': say('اكتب رقمًا بلا كسور', 'Enter a whole number'),
        'Controls.SelectEditor.EmptyItemText': say('اختر', 'select'),
      });
      const element = holder.appendChild(document.createElement('div'));
      const fields = new S.PropertyGrid({ element, idPrefix: 'Product_', mode: 2, items: itemsOf(say, S), value: { Name: say('كرسي مكتب بظهر شبكي', 'Office chair with a mesh back'), Code: 'LZ-10760', Status: 'active', Price: 1250, Quantity: 12, Tracked: true, Lowest: 5 } });
      const validator = new S.Validator(form.current!, S.validateOptions({ invalidHandler() {} }));
      made.current = { fields, check: () => validator.form() };
      setState('ready');
    }, () => { if (isHere) setState('failed'); });
    return () => {
      isHere = false;
      made.current?.fields.destroy();
      made.current = null;
      holder.replaceChildren();
    };
  }, [language]);
  if (state === 'failed') return <Callout tone="danger" title={t('تعذر تحميل ملفات الإطار', 'The files of the framework could not be loaded')} />;
  return (
    <form ref={form} className="frame-form s-Form" onSubmit={event => {
      event.preventDefault();
      if (made.current?.check()) showToast(t('حُفظ المنتج', 'The product is saved'));
    }}>
      {state === 'loading' ? <Skeleton /> : null}
      <div ref={place} />
      <div><Button type="submit" variant="main" disabled={state !== 'ready'}>{t('حفظ', 'Save')}</Button></div>
    </form>
  );
}
