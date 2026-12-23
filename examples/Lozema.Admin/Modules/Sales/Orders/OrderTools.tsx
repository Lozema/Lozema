/** @jsxImportSource react */
import { GroupingBar, QueryBar, readQuery } from '@lozema/react/grid-tools';
import type { ComponentProps } from 'react';
import { say } from '../../Shared/page.tsx';
import ViewsMenu from '../../Shared/ViewsMenu.tsx';
import { askedFor, fieldsOf, GROUPS, readFilters, writeFilters, type Asked, type Filters, type PageData } from './orders.ts';
import { inWordsOf, withoutLanguage } from './words.ts';

/* The controls above the list. The page loads them beside it, so that the list does not wait. */
const title = (field: string) => say(`Db.Sales.Order.${field}`);

/** What stands in the search field and what it means. A saved view names the columns by their keys, and the reader sees their names. */
export function read(typed: string, page: PageData): { q: string; asked: Asked } {
  const fields = fieldsOf(title, page);
  const q = inWordsOf(fields, typed, fields);
  return { q, asked: askedFor(q, readQuery(q, fields)) };
}

export function OrderViews({ page, filters, sort, ...more }: { page: PageData; filters: Filters; sort: readonly string[] } & Pick<ComponentProps<typeof ViewsMenu>, 'view' | 'onView'>) {
  const fields = fieldsOf(title, page);
  /* A shared view is read in both languages. */
  const stored = (address: string) => {
    const one = readFilters(address, Object.keys(page.Statuses));
    return writeFilters({ ...one, q: inWordsOf(withoutLanguage(fields), one.q, fields) });
  };
  return <ViewsMenu list="orders" data={page.Views!} shown={{ address: stored(writeFilters(filters)), sort }} tidy={stored} {...more} />;
}

export function OrderQuery({ page, value, onChange }: { page: PageData; value: string; onChange: (q: string, asked: Asked) => void }) {
  return <QueryBar fields={fieldsOf(title, page)} value={value} onChange={onChange} />;
}

export function OrderGroups({ value, onChange }: { value: readonly string[]; onChange: (groups: string[]) => void }) {
  return <GroupingBar columns={GROUPS.map(id => ({ id, title: title(id) }))} value={value} max={2} canDrop={false} onChange={onChange} />;
}
