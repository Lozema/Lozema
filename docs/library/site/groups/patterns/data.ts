/* Invented records for the page patterns. No name, number or address belongs to anybody. */
import type { Tone } from '@lozema/react';
import type { Words } from '../shell/Frame';

export type { Words };
type Both = readonly [ar: string, en: string];

export interface Order { id: string; customer: Both; date: string; status: 'new' | 'packing' | 'shipped' | 'done' | 'cancelled'; total: number }
export const statuses: Record<Order['status'], { name: Both; tone: Tone }> = {
  new: { name: ['جديد', 'New'], tone: 'info' },
  packing: { name: ['قيد التجهيز', 'Processing'], tone: 'warning' },
  shipped: { name: ['مشحون', 'Shipped'], tone: 'info' },
  done: { name: ['تم التسليم', 'Delivered'], tone: 'success' },
  cancelled: { name: ['ملغي', 'Cancelled'], tone: 'neutral' },
};
const customers: readonly Both[] = [['شركة النور للتجارة', 'Al Noor Trading'], ['مؤسسة الأفق', 'Horizon Est.'], ['أحمد إبراهيم', 'Ahmed Ibrahim'], ['Blue Office LLC', 'Blue Office LLC'], ['شركة الواحة', 'Oasis Co.'], ['سارة خليل', 'Sara Khalil']];
const statusIds = ['new', 'packing', 'shipped', 'done', 'cancelled'] as const;
export const orders: readonly Order[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(10760 - i),
  customer: customers[(i * 5) % customers.length]!,
  date: `2026-12-${String(22 - Math.floor(i / 2)).padStart(2, '0')}`,
  status: statusIds[(i * 3) % statusIds.length]!,
  total: ((i * 737) % 4900) + 125.5,
}));

export interface Employee { id: string; name: Both; email: string; roles: readonly RoleId[]; active: boolean; seen: string | null }
export const roles: Record<'admin' | 'sales' | 'stock' | 'audit', Both> = { admin: ['مدير النظام', 'Administrator'], sales: ['المبيعات', 'Sales'], stock: ['المخزون', 'Stock'], audit: ['المراجعة', 'Audit'] };
export type RoleId = keyof typeof roles;
export const me = 'mona';
export const people: readonly Employee[] = [
  { id: 'mona', name: ['منى أحمد', 'Mona Ahmed'], email: 'mona@example.com', roles: ['admin'], active: true, seen: '2026-12-22T11:55:00Z' },
  { id: 'omar', name: ['عمر سالم', 'Omar Salem'], email: 'omar@example.com', roles: ['sales', 'stock'], active: true, seen: '2026-12-22T09:10:00Z' },
  { id: 'layla', name: ['ليلى حسن', 'Layla Hassan'], email: 'layla@example.com', roles: ['audit'], active: true, seen: '2026-12-20T14:30:00Z' },
  { id: 'james', name: ['James Carter', 'James Carter'], email: 'james@example.com', roles: ['sales'], active: false, seen: '2026-11-02T08:00:00Z' },
  { id: 'huda', name: ['هدى يوسف', 'Huda Youssef'], email: 'huda@example.com', roles: ['stock'], active: true, seen: null },
];

/** Stands for your request to the server. */
export const wait = (ms = 700) => new Promise<void>(done => setTimeout(done, ms));
