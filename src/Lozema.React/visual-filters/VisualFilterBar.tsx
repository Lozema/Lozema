/** @jsxImportSource react */
import { lazy, Suspense, useState } from 'react';
import { FilterSet, type FilterSetProps } from '../filter-set/filter-set';
import { SegmentedControl, Skeleton } from '../index';
import { useIsWide } from '../shared/useIsWide';
import type { Answer, VisualFilter } from './FilterChart';
import { useWords } from './words';

/* On a phone, and for people who stay with fields, no chart is loaded. */
const FilterChart = lazy(async () => ({ default: (await import('./FilterChart')).FilterChart }));

export interface VisualFilterBarProps extends FilterSetProps {
  /** The filters that also have a chart. The others stay fields in both looks. */
  charts: readonly VisualFilter[];
  look: 'charts' | 'fields';
  /** The person has switched. Keep it for the person or in a saved view. */
  onLook: (look: 'charts' | 'fields') => void;
}

/** The filters above a list as small charts, with a switch back to fields. Both write the same values, so nothing is lost on the way. On a phone the fields show. */
export function VisualFilterBar({ charts, look, onLook, filters, tools, ...bar }: VisualFilterBarProps) {
  const words = useWords();
  const isWide = useIsWide();
  const [answers, setAnswers] = useState<Readonly<Record<string, Answer>>>({});
  const drawn = isWide && look === 'charts' ? charts : [];
  return (
    <div className={drawn.length ? 'lz-visual-filters lz-visual-on' : 'lz-visual-filters'}>
      <FilterSet
        {...bar}
        filters={filters.map(one => {
          const filter = drawn.find(({ id }) => id === one.id);
          return filter ? { ...one, group: true, control: <Suspense fallback={<div className="lz-filter-chart"><div aria-busy="true"><Skeleton shape="card" count={1} /></div></div>}><FilterChart label={one.label} filter={filter} answer={answers[one.id]} onAnswer={answer => setAnswers(before => ({ ...before, [one.id]: answer }))} /></Suspense> } : one;
        })}
        tools={<>
          {tools}
          {isWide ? <SegmentedControl<'charts' | 'fields'> label={words.look} value={look} onChange={onLook} items={[{ value: 'charts', text: words.charts, icon: 'chart', iconOnly: true }, { value: 'fields', text: words.fields, icon: 'filter', iconOnly: true }]} /> : null}
        </>}
      />
    </div>
  );
}
