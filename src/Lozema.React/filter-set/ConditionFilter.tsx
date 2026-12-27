/** @jsxImportSource react */
import type { Reader } from '@lozema/core';
import { lazy, Suspense, type ReactNode } from 'react';
import { PopoverButton, Skeleton, useReader } from '../index';
import { describeCondition, type FilterCondition, type FilterField } from '../conditions/conditions';
import type { SetFilter } from './FilterSet';
import { useWords } from './words';

/* The dates, numbers and lists of the panel come when somebody goes near a filter, so the page opens without them. */
const load = () => { void import('./ConditionEditor'); };
const ConditionEditor = lazy(async () => ({ default: (await import('./ConditionEditor')).ConditionEditor }));

export interface FilterButtonProps {
  /** The name of the filter. It is the title of the panel. */
  label: string;
  /** Its value in words, or `null` for all. */
  active: string | null;
  disabled?: boolean | undefined;
  /** As a function it gets `close`. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/** A filter that needs more room than its place in the bar: the button shows the value, and its panel holds the controls. */
export function FilterButton(props: FilterButtonProps) {
  return <Drawn {...props} />;
}
function Drawn({ label, active, disabled, children, onNear }: FilterButtonProps & { onNear?: () => void }) {
  const words = useWords();
  const said = active ?? words.any;
  return <PopoverButton className="lz-filter-button" label={said} heading={label} aria-label={`${label}: ${said}`} disabled={disabled} onPointerEnter={onNear} onFocus={onNear}>{children}</PopoverButton>;
}

const wordsOf = (condition: FilterCondition, field: FilterField, words: ReturnType<typeof useWords>, reader: Reader) =>
  field.type === 'yesNo' ? (condition.value === false ? words.no : words.yes) : describeCondition(condition, [{ ...field, text: '' }], reader).trim();

export interface ConditionFilterProps {
  field: FilterField;
  /** The condition of this field, or `null`. */
  value: FilterCondition | null;
  onChange: (value: FilterCondition | null) => void;
  disabled?: boolean | undefined;
}

/** One field that people include or exclude by: what it contains or not, one of some values or none of them, more, less, between, empty. */
export function ConditionFilter({ field, value, onChange, disabled }: ConditionFilterProps) {
  const words = useWords();
  const reader = useReader();
  return (
    <Drawn label={field.text} active={value && wordsOf(value, field, words, reader)} disabled={disabled} onNear={load}>
      {close => <Suspense fallback={<Skeleton count={3} />}><ConditionEditor field={field} value={value} onDone={next => { onChange(next); close(); }} /></Suspense>}
    </Drawn>
  );
}

/** A filter for each field, ready for `FilterSet`. `toCriteria({ match: 'all', rules: value }, fields)` makes the request of the conditions, and `readConditions` reads them again. */
export const useConditionFilters = (fields: readonly FilterField[], value: readonly FilterCondition[], onChange: (value: FilterCondition[]) => void): SetFilter[] => {
  const words = useWords();
  const reader = useReader();
  return fields.map(field => {
    const condition = value.find(one => one.field === field.name) ?? null;
    const put = (next: FilterCondition | null) => onChange([...value.filter(one => one.field !== field.name), ...(next ? [next] : [])]);
    return { id: field.name, label: field.text, group: true, active: condition && wordsOf(condition, field, words, reader), onRemove: () => put(null), control: <ConditionFilter field={field} value={condition} onChange={put} /> };
  });
};
