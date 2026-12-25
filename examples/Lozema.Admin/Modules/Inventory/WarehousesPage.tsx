/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { Badge, Button, Checkbox, EmptyState, ErrorSummary, Field, FilterBar, showToast, SidePanel, TextInput, Toasts, type FormError } from '@lozema/react';
import { gridPageInit, stringFormat } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ListGrid } from '@lozema/bridge/list-grid';
import { holdRows, type Held } from '@lozema/bridge/list-local';
import { readInOrder, tellProblem } from '@lozema/bridge/list-parts';
import { ask, drawn, inPage, pageData, reader, Refusal, say } from '../Shared/page.tsx';

interface Warehouse { WarehouseId: number; Code: string; ArabicName: string; EnglishName?: string; IsDefault: boolean; IsActive: number; OnHand: number; Reserved: number; Version: number }
interface Counts { shown: number; all: number }
interface Form { Code: string; ArabicName: string; EnglishName: string; IsDefault: boolean; IsActive: boolean }

const page = pageData<{ MayEdit: boolean }>();
const text = (key: string) => say(`Site.Inventory.${key}`);
const name = (field: string) => say(`Db.Inventory.Warehouse.${field}`);
const heard: { open?: (one: Warehouse) => void; shown?: (counts: Counts) => void } = {};
const nameOf = (one: Warehouse) => (reader.language === 'en' ? one.EnglishName : undefined) ?? one.ArabicName;
const NAME = reader.language === 'en' ? 'EnglishName' : 'ArabicName';

/** A company has some dozen warehouses at most, so all of them are in the page: searching and sorting ask no server. */
class WarehousesGrid extends ListGrid<Warehouse, null, { filters: null }> {
  /* Set while the constructor of the framework runs, so a field with a value would empty it again. */
  declare held: Held<Warehouse>;
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Inventory.WarehousesGrid');
  protected override getIdProperty() { return 'WarehouseId'; }
  protected override getService() { return 'Inventory/Warehouse'; }
  protected override getInitialTitle(): string { return text('Warehouses'); }
  protected override toRequest() { return {}; }
  protected override usePager() { return false; }
  protected override getDefaultSortBy() { return [NAME]; }
  protected override afterInit() {
    super.afterInit();
    /* Without an English name the Arabic one is shown, and stands where that one belongs. */
    this.held = holdRows<Warehouse>(this, { text: one => `${one.Code} ${one.ArabicName} ${one.EnglishName ?? ''}`, sortValue: { [NAME]: nameOf }, onShown: counts => heard.shown?.(counts) });
  }
  protected override phoneLines(): [string, string?][] { return [[NAME, 'IsActive'], ['Code', 'OnHand']]; }
  protected override createColumns(): Column<Warehouse>[] {
    const quantity = (field: 'OnHand' | 'Reserved'): Column<Warehouse> => ({ field, name: name(field), width: 140, format: ({ item }) => item ? drawn(<span className="lz-num">{formatNumber(item[field], reader)}</span>) : '' });
    const columns: Column<Warehouse>[] = [
      { field: NAME, name: text('Warehouse'), width: 280, format: ({ item }) => {
        if (!item) return '';
        if (!page.MayEdit) return drawn(<bdi>{nameOf(item)}</bdi>);
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = nameOf(item);
        open.addEventListener('click', () => heard.open?.(item));
        return open;
      } },
      { field: 'Code', name: name('Code'), width: 130, format: ({ item }) => drawn(<span className="lz-num" dir="ltr">{item?.Code}</span>) },
      { field: 'IsActive', name: name('IsActive'), width: 200, format: ({ item }) => item ? drawn(<span className="host-line">{item.IsActive === 1 ? <Badge tone="success">{text('InUse')}</Badge> : <Badge tone="neutral">{text('Closed')}</Badge>}{item.IsDefault ? <Badge tone="info">{name('IsDefault')}</Badge> : null}</span>) : '' },
      quantity('OnHand'),
      quantity('Reserved'),
    ];
    return this.fit(columns.map(column => ({ ...column, sortable: true })));
  }
}
const grid = new WarehousesGrid({ element: '#list', filters: null });
gridPageInit(grid);

/** Without a warehouse it adds one. */
function WarehousePanel({ one, onClose }: { one: Warehouse | null; onClose: () => void }) {
  const [saved] = useState<Form>({ Code: one?.Code ?? '', ArabicName: one?.ArabicName ?? '', EnglishName: one?.EnglishName ?? '', IsDefault: one?.IsDefault ?? false, IsActive: one ? one.IsActive === 1 : true });
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const change = (part: Partial<Form>) => setForm(now => ({ ...now, ...part }));
  const isDirty = (Object.keys(form) as (keyof Form)[]).some(field => form[field] !== saved[field]);
  const fail = (found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const errorOf = (field: string) => errors.find(error => error.fieldId === `warehouse-${field}`)?.message;

  const save = async () => {
    const missing = (['ArabicName', 'Code'] as const).filter(field => !form[field].trim());
    if (missing.length) return fail(missing.map(field => ({ fieldId: `warehouse-${field}`, message: say('Site.Products.Needed').replace('{0}', name(field)) })));
    setBusy(true);
    const Entity = { ...form, IsActive: form.IsActive ? 1 : 0 };
    try {
      await (one ? ask('Inventory/Warehouse/Update', { EntityId: one.WarehouseId, Entity: { ...Entity, Version: one.Version } }) : ask('Inventory/Warehouse/Create', { Entity }));
      showToast(text('WarehouseSaved'));
      grid.refresh();
      onClose();
    } catch (error) {
      const field = error instanceof Refusal && error.field && error.field in form ? error.field : undefined;
      fail([{ message: (error as Error).message, fieldId: field && `warehouse-${field}` }]);
      setBusy(false);
    }
  };
  return (
    <SidePanel open title={one ? nameOf(one) : text('Add')} dirty={isDirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id="warehouse-ArabicName" label={name('ArabicName')} required error={errorOf('ArabicName')}><TextInput lang="ar" dir="rtl" maxLength={100} value={form.ArabicName} onChange={ArabicName => change({ ArabicName })} /></Field>
        <Field id="warehouse-EnglishName" label={name('EnglishName')} hint={text('EnglishNameHint')} error={errorOf('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={form.EnglishName} onChange={EnglishName => change({ EnglishName })} /></Field>
        <Field id="warehouse-Code" label={name('Code')} required hint={text('CodeHint')} error={errorOf('Code')}><TextInput dir="ltr" maxLength={12} autoComplete="off" spellCheck={false} value={form.Code} onChange={Code => change({ Code })} /></Field>
        <Checkbox id="warehouse-IsDefault" label={text('MakeDefault')} hint={text('DefaultHint')} checked={form.IsDefault} onChange={IsDefault => change({ IsDefault })} />
        <Checkbox id="warehouse-IsActive" label={text('InUse')} hint={text('CloseHint')} checked={form.IsActive} onChange={IsActive => change({ IsActive })} />
      </div>
    </SidePanel>
  );
}

function WarehousesTop() {
  const [opened, setOpened] = useState<Warehouse | 'new' | null>(null);
  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState<Counts | null>(null);
  useEffect(() => {
    tellProblem(grid);
    readInOrder(grid);
    heard.open = setOpened;
    heard.shown = setCounts;
    /* The rows can be there before this is. React cannot draw their cells in the middle of this drawing. */
    queueMicrotask(() => { if (grid.held.rows.length) grid.held.show(); });
  }, []);
  const find = (next: string) => { setSearch(next); grid.held.show(next); };
  return (
    <>
      <FilterBar search={search} placeholder={text('WarehouseHint')} count={0} onSearch={find} onClear={() => find('')}
        result={search && counts ? stringFormat(text('WarehousesShown'), formatNumber(counts.shown, reader), formatNumber(counts.all, reader)) : undefined}
        tools={page.MayEdit ? <Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('Add')}</Button> : undefined} />
      {counts?.shown === 0 ? <EmptyState kind={search ? 'noResults' : 'noData'} /> : null}
      {opened === null ? null : <WarehousePanel key={opened === 'new' ? 0 : opened.WarehouseId} one={opened === 'new' ? null : opened} onClose={() => setOpened(null)} />}
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<WarehousesTop />));
