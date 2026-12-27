/* What the server counts. In an application these are queries over the records that the reader may see, and nothing of it is in the page. */
import { matches } from '@lozema/core';
import type { FilterCondition } from '@lozema/react/filter-set';
import { allOrders, type Order } from './orders';
import type { Words } from './words';

export type FieldName = 'status' | 'customer' | 'date';
/** Every question of the page is made of this. */
export interface Question { search: string; where: readonly FilterCondition[] }

const valueOf = (order: Order, field: string) => (field === 'customer' ? order.customerId : field === 'date' ? order.date : order.status);
const holds = (value: string, { operator, value: asked }: FilterCondition) => {
  const [first, last] = [asked].flat().map(String);
  if (operator === 'oneOf' || operator === 'on') return [asked].flat().includes(value);
  if (operator === 'noneOf') return ![asked].flat().includes(value);
  if (operator === 'before') return value < first!;
  if (operator === 'after') return value > first!;
  if (operator === 'between') return value >= first! && value <= last!;
  return operator === 'filled';
};
export const ordersOf = (t: Words, { search, where }: Question): readonly Order[] => allOrders.filter(order => matches(search, order.id, t(...order.customer)) && where.every(one => holds(valueOf(order, one.field), one)));

/** How many orders have each value of a field. Every value is there, also without orders, so that a chart does not jump. */
export const countBy = (t: Words, field: FieldName, question: Question): readonly { id: string; value: number }[] => {
  const found = ordersOf(t, question);
  const ids = [...new Set(allOrders.map(order => valueOf(order, field)))];
  return ids.map(id => ({ id, value: found.filter(order => valueOf(order, field) === id).length }));
};
