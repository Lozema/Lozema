/** @jsxImportSource react */
import { MenuButton } from '../index';
import { fill, useWords } from '../simple-table/words';
import type { SmartData } from './useSmartData';

/** The order of records that have no heads of columns. */
export function SortMenu<Row>({ data: { description: { fields }, content, change } }: { data: SmartData<Row> }) {
  const words = useWords();
  const [sort] = content.sort ?? [];
  const nameOf = (one: string) => fill(one.endsWith(' desc') ? words.down : words.up, fields.find(({ name }) => name === one.replace(/ desc$/, ''))?.label ?? '');
  const orders = fields.filter(one => one.sortable).flatMap(({ name }) => [name, `${name} desc`]);
  return orders.length ? (
    <MenuButton size="sm" variant="quiet" label={sort ? nameOf(sort) : words.sort} items={[
      { text: words.unsorted, choice: 'one', checked: !sort, onSelect: () => change({ sort: undefined }) },
      ...orders.map(one => ({ text: nameOf(one), choice: 'one' as const, checked: one === sort, onSelect: () => change({ sort: [one] }) })),
    ]} />
  ) : null;
}
