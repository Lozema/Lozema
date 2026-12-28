/** @jsxImportSource react */
import { Button, Icon } from '@lozema/react';
import { lazy, Suspense, useState, type ComponentProps } from 'react';
import type { ListField } from './conditions.ts';
import type { ExportProps } from './ExportList.tsx';
import { say } from './page.tsx';

/* Loaded beside the list, which needs it only for an address with a search. */
const tools = import('./ListTools.tsx');
const Query = lazy(async () => ({ default: (await tools).Query }));
const Views = lazy(async () => ({ default: (await tools).ListViews }));
const InHeaders = lazy(async () => ({ default: (await tools).ColumnFilters }));
const Look = lazy(async () => ({ default: (await import('./ListPanels.tsx')).ListLook }));
const Groups = lazy(async () => ({ default: (await tools).ListGroups }));

/** Filters from an address, with what their search means. */
export const withAsked = async <Filters extends { q: string }>(filters: Filters, fields: readonly ListField[]): Promise<Filters> =>
  filters.q ? { ...filters, ...(await tools).readTyped(filters.q, fields) } : filters;

/** While this is there, host.css keeps the tools and the table out of sight, so that nothing moves when they are complete. */
export const Waiting = ({ className = '' }: { className?: string }) => <div className={`${className} host-waiting`} />;

/** The search field of a list. It takes words and conditions such as `total>100`, and starts on Enter. */
export const ListQuery = (props: ComponentProps<typeof Query>) => <Suspense fallback={<Waiting className="lz-query" />}><Query {...props} /></Suspense>;
export const ListViews = (props: ComponentProps<typeof Views>) => <Suspense fallback={<Waiting />}><Views {...props} /></Suspense>;
export const ListGroups = (props: ComponentProps<typeof Groups>) => <Suspense fallback={<Waiting />}><Groups {...props} /></Suspense>;
/** Which columns there are, table or cards, and what went wrong with the list. */
export const ListLook = (props: ComponentProps<typeof Look>) => <Suspense fallback={<Waiting />}><Look {...props} /></Suspense>;
/** On a phone a list has no headers, and its conditions are typed. */
export const ListColumnFilters = ({ grid, ...more }: Omit<ComponentProps<typeof InHeaders>, 'grid'> & { grid: ComponentProps<typeof InHeaders>['grid'] & { isPhone: boolean } }) => (grid.isPhone ? null : <Suspense><InHeaders grid={grid} {...more} /></Suspense>);

const ExportList = lazy(async () => ({ default: (await import('./ExportList.tsx')).ExportList }));
/** Downloads the list with its search, filters and order. A dialog asks which rows and columns, and which type of file. */
export function ExportMenu(props: ExportProps) {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="download" />{say('Site.Export.Export')}</Button>
      {isOpen ? <Suspense><ExportList {...props} onClose={() => setOpen(false)} /></Suspense> : null}
    </>
  );
}
