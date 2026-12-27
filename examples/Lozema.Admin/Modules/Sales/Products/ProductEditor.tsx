/** @jsxImportSource react */
import { formatMoney } from '@lozema/core';
import { Button, Callout, ConfirmDialog, ErrorSummary, FormSection, SaveBar, SegmentedControl, Select, showToast, Skeleton, Tabs, Toasts } from '@lozema/react';
import { changedValues, mayChange, SmartForm, useSmartForm, type SmartControl } from '@lozema/react/smart-form';
import { stringFormat, type SaveResponse, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { Names } from '../../Audit/entries.ts';
import { valuesOf } from '../../Shared/forms.ts';
import { ask, momentText, reader, Refusal, say } from '../../Shared/page.tsx';
import { changedByBoth, priceWithTax, SECTION_NAMES, sectionOf, SECTIONS, type SectionName } from './productForm.ts';
import { StatusBadge } from './StatusBadge.tsx';
import { CURRENCY, nameIn, type Category, type EditorData, type Failure, type Product } from './products.ts';

const RecordHistory = lazy(async () => ({ default: (await import('../../Audit/RecordHistory.tsx')).RecordHistory }));
const ProductMarks = lazy(() => import('./ProductMarks.tsx'));
const ProductStock = lazy(() => import('./ProductStock.tsx'));
type Layout = 'tabbed' | 'classic';
const ProductPictures = lazy(async () => ({ default: (await import('../Pictures/ProductPictures.tsx')).ProductPictures }));
type TabName = SectionName | 'pictures' | 'history';
interface Deleted extends ServiceResponse { Deleted: number[]; Failed: Failure[] }
const text = (key: string) => say(`Site.Products.${key}`);
const SECTION_TEXT: Record<SectionName, string> = { basics: 'Basics', price: 'Price', stock: 'Stock' };

/** Shows an element that lives outside the layouts. */
function Place({ element }: { element: HTMLElement }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { box.current?.append(element); }, [element]);
  return <div ref={box} />;
}

/** The categories come from their own list, and stay a plain choice however many there are. */
const CONTROLS = {
  CategoryId: ({ field, value, choices = [], readOnly, onChange }: SmartControl) => <Select items={choices.map(one => ({ value: String(one.value), text: one.text }))} value={value ? String(value) : null} placeholder={field.placeholder ?? undefined} disabled={readOnly} onChange={next => onChange(next === null ? null : Number(next))} />,
};

/** The page has a layout of its own. The fields in it, their names, limits and rights come from `ProductForm` in C#. */
export default function ProductEditor({ page, initial, categories, read }: { page: EditorData; initial: Product | null; categories: readonly Category[]; read: (id: number) => Promise<Product> }) {
  const description = page.Form;
  const [product, setProduct] = useState(initial);
  const [saved, setSaved] = useState(() => valuesOf(description, initial));
  const form = useSmartForm(description, saved, { id: 'product', isNew: !product });
  const [isBusy, setBusy] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const [conflict, setConflict] = useState<{ by: string; both: string[] } | null>(null);
  const [layout, setLayout] = useState<Layout>(document.documentElement.dataset['recordLayout'] === 'classic' ? 'classic' : 'tabbed');
  const [tab, setTab] = useState<TabName>(() => [...SECTION_NAMES, 'pictures' as const, ...(page.History ? ['history' as const] : [])].find(name => name === location.hash.slice(1)) ?? 'basics');
  /* Every section is made once and moved between the layouts, so nothing that was typed is lost when the layout changes. */
  const [places] = useState((): Record<SectionName | 'pictures', HTMLElement> => ({ pictures: document.createElement('div'), basics: document.createElement('div'), price: document.createElement('div'), stock: document.createElement('div') }));

  const open = (name: string) => { setTab(name as TabName); history.replaceState(history.state, '', `#${name}`); };
  const show = (now: Product, from: typeof saved) => { setProduct(now); setSaved(valuesOf(description, now)); form.rebase(valuesOf(description, now), from); };
  const refuse = (message: string, field = '') => { form.refuse({ [field]: message }); if (field) open(sectionOf(field)); };
  const discard = () => { form.reset(); setConflict(null); };

  const save = async () => {
    if (!form.check()) return open(sectionOf(form.wrong[0]!));
    const sent = form.values;
    setBusy(true);
    try {
      const { EntityId } = product
        ? await ask<SaveResponse>('Sales/Product/Update', { EntityId: product.ProductId, Entity: { ...changedValues(saved, sent), Version: product.Version } })
        : await ask<SaveResponse>('Sales/Product/Create', { Entity: Object.fromEntries(description.fields.flatMap(field => (mayChange(field, true) && sent[field.name] !== null ? [[field.name, sent[field.name]]] : []))) });
      setConflict(null);
      const now = await read(Number(EntityId));
      show(now, sent);
      document.title = nameIn(reader.language, now);
      if (!product) history.replaceState(null, '', new URL(String(EntityId), location.href));
      showToast(text('Saved'));
    } catch (error) {
      if (product && error instanceof Refusal && error.code === 'ConcurrencyConflict') await takeOver(product);
      else refuse((error as Error).message, error instanceof Refusal && error.field && error.field in sent ? error.field : '');
    }
    setBusy(false);
  };
  const takeOver = async ({ ProductId }: Product) => {
    try {
      const now = await read(ProductId);
      const both = changedByBoth(saved, form.values, valuesOf(description, now));
      show(now, saved);
      setConflict({ by: now.LastChangedBy ?? '', both });
    } catch (error) {
      refuse((error as Error).message);
    }
  };
  const chooseLayout = async (next: Layout) => {
    setLayout(next);
    try {
      await ask('Settings/Preference/Update', { Choices: { RecordLayout: next } });
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  const remove = async () => {
    const { Failed } = await ask<Deleted>('Sales/Product/Delete', { ProductIds: [product!.ProductId] });
    if (Failed[0]) throw new Error(Failed[0].Message);
    flushSync(discard);
    location.assign(new URL('../products', location.href));
  };

  const fields = (...names: string[]) => <SmartForm {...form.props} names={names} controls={CONTROLS} choices={{ CategoryId: categories.map(one => ({ value: one.CategoryId, text: nameIn(reader.language, one) })) }} />;
  const total = priceWithTax(form.values);
  const sections: Record<SectionName, ReactNode> = {
    basics: <FormSection title={text('Basics')}>{fields(...SECTIONS.basics)}</FormSection>,
    price: (
      <FormSection title={text('Price')} description={page.MayPrice ? undefined : text('NoRight')}>
        {fields(...SECTIONS.price)}
        <dl className="host-facts lz-wide"><div><dt>{text('WithTax')}</dt><dd className="lz-num">{total === null ? '—' : formatMoney(total, CURRENCY, reader)}</dd></div></dl>
      </FormSection>
    ),
    stock: (
      <FormSection title={text('Stock')} description={page.MayStock ? undefined : text('NoRight')}>
        {product ? <div className="lz-wide"><Suspense fallback={<Skeleton />}><ProductStock product={product} longestReason={page.LongestReason} mayChange={page.MayStock} maySeeMovements={page.MaySeeMovements} /></Suspense></div> : fields('OpeningStock')}
        {fields('LowStockLimit')}
      </FormSection>
    ),
  };
  const wrongIn = (name: SectionName) => Object.keys(form.props.errors ?? {}).filter(field => sectionOf(field) === name).length || undefined;

  /* Read when it is looked at, and again after each save. */
  const pastOf = ({ ProductId, Version }: Product, names: Names, level: 2 | 3) => <Suspense fallback={<Skeleton />}><RecordHistory names={names} type="Sales.Product" id={ProductId} version={Version} level={level} /></Suspense>;
  const past = product && page.History ? { product, names: page.History } : null;

  return (
    <>
      <header className="host-record-head">
        <div>
          <h1><bdi>{product ? nameIn(reader.language, product) : text('Add')}</bdi> {product ? <StatusBadge page={page} status={product.Status} /> : null}</h1>
          {product ? <p><span className="lz-num lz-ltr">{product.Code}</span> · {say('Db.Sales.Product.LastChanged')} <span className="lz-num lz-ltr">{momentText(product.LastChanged)}</span>{product.LastChangedBy ? <> · <bdi>{product.LastChangedBy}</bdi></> : null}</p> : null}
        </div>
        <div className="host-filter-ends">
          {product ? <Suspense><ProductMarks product={product} onChange={apply => setProduct(now => now && apply(now))} /></Suspense> : null}
          <SegmentedControl<Layout> label={say('Site.Settings.RecordLayout')} value={layout} onChange={next => void chooseLayout(next)} items={[{ value: 'tabbed', text: say('Site.Settings.Tabbed') }, { value: 'classic', text: say('Site.Settings.Classic') }]} />
          {product && page.MayDelete ? <Button onClick={() => setAsking(true)}>{text('Delete')}</Button> : null}
        </div>
      </header>
      {conflict ? (
        <Callout tone="warning" title={stringFormat(text('Conflict'), conflict.by)} announce>
          {conflict.both.length ? stringFormat(text('ConflictBoth'), conflict.both.map(field => description.fields.find(one => one.name === field)!.label).join(reader.language === 'ar' ? '، ' : ', ')) : text('ConflictMerged')}
        </Callout>
      ) : null}
      <ErrorSummary errors={form.errors} attempt={form.attempt} />
      {layout === 'tabbed'
        ? <Tabs label={text('Product')} selected={tab} onSelect={open} items={[
          ...SECTION_NAMES.map(name => ({ id: name, label: text(SECTION_TEXT[name]), errors: wrongIn(name), content: <Place element={places[name]} /> })),
          { id: 'pictures', label: text('Pictures'), content: <Place element={places.pictures} /> },
          ...(past ? [{ id: 'history', label: say('Site.Audit.History'), content: tab === 'history' ? pastOf(past.product, past.names, 2) : null }] : []),
        ]} />
        : <div className="host-fields">{SECTION_NAMES.map(name => <Place key={name} element={places[name]} />)}<Place element={places.pictures} />{past ? <FormSection title={say('Site.Audit.History')}><div className="lz-wide">{pastOf(past.product, past.names, 3)}</div></FormSection> : null}</div>}
      {SECTION_NAMES.map(name => createPortal(sections[name], places[name], name))}
      {createPortal(
        <FormSection title={text('Pictures')} description={text(product ? 'PicturesHelp' : 'PicturesLater')}>
          {product ? <div className="lz-wide"><Suspense fallback={<Skeleton />}><ProductPictures productId={product.ProductId} name={nameIn(reader.language, product)} /></Suspense></div> : null}
        </FormSection>,
        places.pictures,
      )}
      <SaveBar dirty={form.dirty} saving={isBusy} onSave={() => void save()} onDiscard={discard} />
      <ConfirmDialog open={isAsking} danger title={stringFormat(text('DeleteOne'), product ? nameIn(reader.language, product) : '')} confirmText={text('Delete')} cancelText={text('KeepOne')} onCancel={() => setAsking(false)} onConfirm={remove}>
        {text('DeleteMeaning')}
      </ConfirmDialog>
      <Toasts />
    </>
  );
}
