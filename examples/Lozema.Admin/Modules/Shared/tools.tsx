/** @jsxImportSource react */
import type { GridField } from '@lozema/react/grid-tools';
import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react';
import type { Asked } from './conditions.ts';
import { withView, type Opening } from './views.ts';

/* Loaded beside the list, which needs it only for an address with a search. */
const tools = import('./ListTools.tsx');
const Query = lazy(async () => ({ default: (await tools).QueryBar }));
const Views = lazy(async () => ({ default: (await tools).ListViews }));
const InHeaders = lazy(async () => ({ default: (await tools).ColumnFilters }));
const Groups = lazy(async () => ({ default: (await tools).ListGroups }));

/** Filters from an address, with what their search means. */
export const withAsked = async <Filters extends { q: string }>(filters: Filters, fields: readonly GridField[]): Promise<Filters> =>
  filters.q ? { ...filters, ...(await tools).readTyped(filters.q, fields) } : filters;

/** While this is there, host.css keeps the tools and the table out of sight, so that nothing moves when they are complete. */
const Waiting = ({ className = '' }: { className?: string }) => <div className={`${className} host-waiting`} />;

/** The search field of a list. It takes words and conditions such as `total>100`, and starts on Enter. */
export function ListQuery({ fields, value, hint, onChange }: { fields: readonly GridField[]; value: string; hint: string; onChange: (part: { q: string; asked: Asked }) => void }) {
  return <Suspense fallback={<Waiting className="lz-query" />}><Query fields={fields} value={value} placeholder={hint} onChange={(q, { text, filters }) => onChange({ q, asked: { text, filters } })} /></Suspense>;
}
export const ListViews = (props: ComponentProps<typeof Views>) => <Suspense fallback={<Waiting />}><Views {...props} /></Suspense>;
export const ListGroups = (props: ComponentProps<typeof Groups>) => <Suspense fallback={<Waiting />}><Groups {...props} /></Suspense>;
/** On a phone a list has no headers, and its conditions are typed. */
export const ListColumnFilters = ({ grid, ...more }: Omit<ComponentProps<typeof InHeaders>, 'grid'> & { grid: ComponentProps<typeof InHeaders>['grid'] & { isPhone: boolean } }) => (grid.isPhone ? null : <Suspense><InHeaders grid={grid} {...more} /></Suspense>);

/** The open view and the order of a list. `keep` writes the filters and the view into the address, and leaves the `record` there that stands beside the list. */
export function useViews(grid: { hearOrder: (tell: (sort: readonly string[]) => void) => void }, opening: Opening, record?: string) {
  const [view, setView] = useState(opening.view);
  const [sort, setSort] = useState(opening.sort);
  useEffect(() => { grid.hearOrder(setSort); }, [grid]);
  const keep = (address: string, open = view) => {
    setView(open);
    history.replaceState(null, '', location.pathname + withView(address, open, record));
  };
  return { view, sort, setSort, keep };
}
