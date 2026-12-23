/** @jsxImportSource react */
import { GroupingBar, QueryBar, readQuery } from '@lozema/react/grid-tools';
import { say } from '../../Shared/page.tsx';
import { askedFor, fieldsOf, GROUPS, type Asked, type PageData } from './orders.ts';

/* The controls above the list. The page loads them beside it, so that the list does not wait. */
const title = (field: string) => say(`Db.Sales.Order.${field}`);

export const read = (q: string, page: PageData): Asked => askedFor(q, readQuery(q, fieldsOf(title, page)));

export function OrderQuery({ page, value, onChange }: { page: PageData; value: string; onChange: (q: string, asked: Asked) => void }) {
  return <QueryBar fields={fieldsOf(title, page)} value={value} onChange={onChange} />;
}

export function OrderGroups({ value, onChange }: { value: readonly string[]; onChange: (groups: string[]) => void }) {
  return <GroupingBar columns={GROUPS.map(id => ({ id, title: title(id) }))} value={value} max={2} canDrop={false} onChange={onChange} />;
}
