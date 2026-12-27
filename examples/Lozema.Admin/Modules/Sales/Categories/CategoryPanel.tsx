/** @jsxImportSource react */
import { Button, Combobox, ErrorSummary, showToast, SidePanel } from '@lozema/react';
import { SmartForm, useSmartForm, type DescribedData, type SmartControl } from '@lozema/react/smart-form';
import { useState } from 'react';
import { ask, reader, Refusal } from '../../Shared/page.tsx';
import { nameOf, page, text, treeOf, type Category } from './categories.ts';

/** Where a category can stand: not within itself, and not below one that has the last level already. */
function placesFor(one: Category | null, rows: readonly Category[]) {
  const { first, below } = treeOf(rows);
  const heightOf = (row: Category): number => 1 + Math.max(0, ...below(row).map(heightOf));
  const height = one ? heightOf(one) : 1;
  const places: { value: string; text: string; detail?: string; other?: string }[] = [];
  const add = (row: Category, above: string[]) => {
    if (row.CategoryId === one?.CategoryId || above.length + 1 + height > page.MostLevels) return;
    const other = reader.language === 'en' ? row.ArabicName : row.EnglishName;
    places.push({ value: String(row.CategoryId), text: nameOf(row), ...(above.length ? { detail: above.join(' / ') } : {}), ...(other ? { other } : {}) });
    for (const child of below(row)) add(child, [...above, nameOf(row)]);
  };
  for (const row of first) add(row, []);
  return places;
}

/** For the field that `CategoryRow` marks with `[Control("place")]`. */
const placeControl = (places: ReturnType<typeof placesFor>) => ({ value, onChange }: SmartControl) => (
  <Combobox items={places} value={value === null ? null : String(value)} clearable placeholder={text('FirstLevel')} onChange={next => onChange(next === null ? null : Number(next))} />
);

/** Without a category it adds one. The fields, their names, limits and rights come from `CategoryRow`. */
export function CategoryPanel({ description, one, rows, onSaved, onClose }: { description: DescribedData; one: Category | null; rows: readonly Category[]; onSaved: () => void; onClose: () => void }) {
  const [controls] = useState(() => ({ place: placeControl(placesFor(one, rows)) }));
  const form = useSmartForm(description, { ArabicName: one?.ArabicName ?? null, EnglishName: one?.EnglishName ?? null, ParentId: one?.ParentId ?? null }, { isNew: !one });
  const [isBusy, setBusy] = useState(false);

  const save = async () => {
    if (!form.check()) return;
    setBusy(true);
    try {
      await (one ? ask('Sales/Category/Update', { EntityId: one.CategoryId, Entity: { ...form.values, Version: one.Version } }) : ask('Sales/Category/Create', { Entity: form.values }));
      showToast(text('Saved'));
      onSaved();
      onClose();
    } catch (error) {
      form.refuse({ [error instanceof Refusal && error.field && error.field in form.values ? error.field : '']: (error as Error).message });
      setBusy(false);
    }
  };
  return (
    <SidePanel open title={one ? nameOf(one) : text('Add')} dirty={form.dirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!form.dirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={form.errors} attempt={form.attempt} />
        <SmartForm {...form.props} controls={controls} />
      </div>
    </SidePanel>
  );
}
