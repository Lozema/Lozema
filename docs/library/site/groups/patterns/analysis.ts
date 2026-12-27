/* What the server counts. In an application these are queries over the records that the reader may see, and nothing of it is in the page. */
import type { FilterCondition } from '@lozema/react/filter-set';
import { allOrders, type Order } from './orders';

export type FieldName = 'status' | 'customer' | 'date';
/** Every question of the page is made of this. */
export interface Question { search: string; where: readonly FilterCondition[] }

const valueOf = (order: Order, field: string) => (field === 'customer' ? order.customer[1] : field === 'date' ? order.date : order.status);
const holds = (value: string, { operator, value: asked }: FilterCondition) => {
  const [first, last] = [asked].flat().map(String);
  if (operator === 'oneOf' || operator === 'on') return [asked].flat().includes(value);
  if (operator === 'noneOf') return ![asked].flat().includes(value);
  if (operator === 'before') return value < first!;
  if (operator === 'after') return value > first!;
  if (operator === 'between') return value >= first! && value <= last!;
  return operator === 'filled';
};
export const ordersOf = ({ search, where }: Question): readonly Order[] => allOrders.filter(order => `${order.id} ${order.customer.join(' ')}`.toLowerCase().includes(search.trim().toLowerCase()) && where.every(one => holds(valueOf(order, one.field), one)));

/** How many orders have each value of a field. Every value is there, also without orders, so that a chart does not jump. */
export const countBy = (field: FieldName, question: Question): readonly { id: string; value: number }[] => {
  const found = ordersOf(question);
  const ids = [...new Set(allOrders.map(order => valueOf(order, field)))];
  return ids.map(id => ({ id, value: found.filter(order => valueOf(order, field) === id).length }));
};
