/** @jsxImportSource react */
import { Combobox } from '@lozema/react';
import type { DescribedData, SmartControl } from '@lozema/react/smart-form';
import { useState } from 'react';
import { FormPanel } from '../../Shared/FormPanel.tsx';
import { valuesOf } from '../../Shared/forms.ts';
import { reader } from '../../Shared/page.tsx';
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
export function CategoryPanel({ one, rows, ...panel }: { description: DescribedData; one: Category | null; rows: readonly Category[]; onSaved: () => void; onClose: () => void }) {
  const [controls] = useState(() => ({ place: placeControl(placesFor(one, rows)) }));
  return (
    <FormPanel {...panel} title={one ? nameOf(one) : text('Add')} service="Sales/Category" one={one && { id: one.CategoryId, version: one.Version }} words={{ save: text('Save'), saved: text('Saved') }} controls={controls}
      values={valuesOf(panel.description, one)} />
  );
}
