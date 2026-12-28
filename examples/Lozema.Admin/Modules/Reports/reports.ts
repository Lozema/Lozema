import { addDays, addMonths, compareTexts, formatDate, type Reader } from '@lozema/core';
import { readExploration, type Exploration, type ExploreDimension, type ExploreMeasure } from '@lozema/react/chart-explorer';
import type { PivotField, PivotLayout, PivotRow } from '@lozema/react/pivot-table';
import { isDay, toAddress } from '../Shared/conditions.ts';
import type { ViewsData } from '../Shared/views.ts';

/** ReportsPageModel of the server. */
export interface PageData { Statuses: Record<string, string>; Payments: Record<string, string>; Views: ViewsData; MaySeeProducts: boolean; Measures: ServerMeasure[]; Dimensions: ServerDimension[] }
/** ReportMeasure and ReportDimension of the server: what this person may count, and by what. */
export interface ServerMeasure { Id: string; Title: string; Adds?: boolean; By: string[] }
export interface ServerDimension { Id: string; Title: string; Type: ExploreDimension['type'] }
/** OrderReportRow and ProductReportRow of the server. Empty values are left out. */
export interface OrderRow { Day: string; Status: string; Payment: string; Orders: number; Total: number }
export interface ProductRow { Month: string; ProductId?: number; ArabicName?: string; EnglishName?: string; CategoryId?: number; CategoryArabicName?: string; CategoryEnglishName?: string; Lines: number; Quantity: number; Amount: number }

export const REPORTS = ['Orders', 'Products', 'Explore'] as const;
export type ReportId = (typeof REPORTS)[number];
/** The reports that the page arranges as a table. */
export type TableId = Exclude<ReportId, 'Explore'>;
/** A named period moves on with the days, also in a saved view. `OwnDays` stays where it is. */
export const PERIODS = ['ThisMonth', 'LastMonth', 'Last90', 'ThisYear', 'LastYear', 'OwnDays'] as const;
export type Period = (typeof PERIODS)[number];
export interface Days { from: string | null; to: string | null }
export interface Asked { report: ReportId; period: Period; days: Days; cancelled: boolean; layout: PivotLayout; chart: Exploration | null }
/** What the explorer offers to this person. */
export interface Offer { measures: readonly ExploreMeasure[]; dimensions: readonly ExploreDimension[] }
export const offerOf = ({ Measures, Dimensions }: Pick<PageData, 'Measures' | 'Dimensions'>): Offer => ({
  measures: Measures.map(({ Id, Title, Adds = false, By }) => ({ id: Id, title: Title, adds: Adds, by: By })),
  dimensions: Dimensions.map(({ Id, Title, Type }) => ({ id: Id, title: Title, type: Type })),
});

/** What a report can be arranged by, what it adds up, the field that counts, and how it opens. */
export const SHAPES: Record<TableId, { groups: readonly string[]; numbers: readonly string[]; count: { field: string; title: string }; first: PivotLayout }> = {
  Orders: { groups: ['Month', 'WeekDay', 'Day', 'Status', 'Payment'], numbers: ['Total'], count: { field: 'Orders', title: 'OrderCount' }, first: { rows: ['Month'], column: 'Payment', measure: 'Total' } },
  Products: { groups: ['Category', 'Product', 'Month'], numbers: ['Quantity', 'Amount'], count: { field: 'Lines', title: 'LineCount' }, first: { rows: ['Category', 'Product'], column: null, measure: 'Amount' } },
};

export function daysOf(period: Period, own: Days, today: string): Days {
  const month = `${today.slice(0, 8)}01`;
  const year = Number(today.slice(0, 4));
  switch (period) {
    case 'ThisMonth': return { from: month, to: today };
    case 'LastMonth': return { from: addMonths(month, -1), to: addDays(month, -1) };
    case 'Last90': return { from: addDays(today, -89), to: today };
    case 'ThisYear': return { from: `${year}-01-01`, to: today };
    case 'LastYear': return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` };
    default: return own;
  }
}

/** What the address asks for. Whatever it says wrong is left at its usual value. */
export function readAsked(address: string, mayProducts: boolean, { measures, dimensions }: Offer): Asked {
  const given = new URLSearchParams(address);
  const wanted = given.get('report');
  const report = wanted === 'Explore' && measures.length ? 'Explore' : wanted === 'Products' && mayProducts ? 'Products' : 'Orders';
  const { groups, numbers, first } = SHAPES[report === 'Explore' ? 'Orders' : report];
  const day = (name: string) => { const value = given.get(name); return isDay(value) ? value : null; };
  const rows = [...new Set(given.get('rows')?.split(','))].filter(row => groups.includes(row)).slice(0, 2);
  const across = given.get('across');
  const sum = given.get('sum');
  const layout = rows.length ? { rows, column: across && groups.includes(across) && !rows.includes(across) ? across : null, measure: sum && numbers.includes(sum) ? sum : null } : first;
  return { report, period: PERIODS.find(one => one === given.get('period')) ?? 'ThisYear', days: { from: day('from'), to: day('to') }, cancelled: given.has('cancelled'), layout,
    chart: report === 'Explore' ? readExploration({ measure: given.get('measure'), by: given.get('by'), split: given.get('split'), kind: given.get('kind') }, measures, dimensions) : null };
}
export const writeAsked = ({ report, period, days, cancelled, layout, chart }: Asked): string => {
  const own = period === 'OwnDays' ? days : null;
  return toAddress({ report, period, from: own?.from ?? null, to: own?.to ?? null, cancelled: cancelled ? '1' : null, ...(chart ? { ...chart } : { rows: layout.rows.join(','), across: layout.column, sum: layout.measure }) });
};

type Say = (key: string) => string;
const DELETED = 'deleted';
/** Sunday first. 2023-01-01 was one. */
const WEEK = Array.from({ length: 7 }, (_, day) => `2023-01-0${day + 1}`);
const weekDay = (day: string) => String(new Date(`${day}T00:00:00Z`).getUTCDay());
const written = (reader: Reader, options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(`${reader.language}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`, { ...options, timeZone: 'UTC' });
  return (day: string) => format.format(new Date(`${day}T00:00:00Z`));
};
const optionsOf = (all: Record<string, string>) => Object.entries(all).map(([value, text]) => ({ value, text }));
const inOrder = (values: Iterable<string>, text: (value: string) => string) => [...new Set(values)].toSorted().map(value => ({ value, text: text(value) }));

export interface Shown { records: PivotRow[]; fields: PivotField[] }

export function showOrders(rows: readonly OrderRow[], { Statuses, Payments }: Pick<PageData, 'Statuses' | 'Payments'>, say: Say, reader: Reader): Shown {
  const month = written(reader, { month: 'long', year: 'numeric' });
  const week = written(reader, { weekday: 'long' });
  return {
    records: rows.map(({ Day, Status, Payment, Orders, Total }) => ({ Month: Day.slice(0, 7), WeekDay: weekDay(Day), Day, Status, Payment, Orders, Total })),
    fields: [
      { id: 'Month', title: say('Month'), kind: 'group', options: inOrder(rows.map(row => row.Day.slice(0, 7)), value => month(`${value}-01`)) },
      { id: 'WeekDay', title: say('WeekDay'), kind: 'group', options: WEEK.map(day => ({ value: weekDay(day), text: week(day) })) },
      { id: 'Day', title: say('Day'), kind: 'group', options: inOrder(rows.map(row => row.Day), value => formatDate(value, reader)) },
      { id: 'Status', title: say('Status'), kind: 'group', options: optionsOf(Statuses) },
      { id: 'Payment', title: say('Payment'), kind: 'group', options: optionsOf(Payments) },
      { id: 'Total', title: say('Total'), kind: 'number' },
    ],
  };
}

export function showProducts(rows: readonly ProductRow[], say: Say, reader: Reader): Shown {
  const month = written(reader, { month: 'long', year: 'numeric' });
  const nameOf = (arabic: string | undefined, english: string | undefined) => (reader.language === 'en' ? english : undefined) ?? arabic ?? '';
  const sort = compareTexts(reader.language);
  const named = (pairs: Iterable<readonly [string, string]>) => [...Array.from(new Map(pairs), ([value, text]) => ({ value, text })).toSorted((a, b) => sort(a.text, b.text)), { value: DELETED, text: say('Deleted') }];
  const known = rows.filter(row => row.ProductId !== undefined);
  return {
    records: rows.map(({ Month, ProductId, CategoryId, Lines, Quantity, Amount }) => ({ Month, Product: String(ProductId ?? DELETED), Category: String(CategoryId ?? DELETED), Lines, Quantity, Amount })),
    fields: [
      { id: 'Category', title: say('Category'), kind: 'group', options: named(known.map(row => [String(row.CategoryId), nameOf(row.CategoryArabicName, row.CategoryEnglishName)] as const)) },
      { id: 'Product', title: say('Product'), kind: 'group', options: named(known.map(row => [String(row.ProductId), nameOf(row.ArabicName, row.EnglishName)] as const)) },
      { id: 'Month', title: say('Month'), kind: 'group', options: inOrder(rows.map(row => row.Month), value => month(`${value}-01`)) },
      { id: 'Quantity', title: say('Quantity'), kind: 'number' },
      { id: 'Amount', title: say('Amount'), kind: 'number' },
    ],
  };
}

/** What people read for the months, days and days of the week of the explorer, and for statuses and payments. The server names categories and products. */
export function namesFor({ Statuses, Payments }: Pick<PageData, 'Statuses' | 'Payments'>, reader: Reader): (dimension: string, value: string) => string | undefined {
  const month = written(reader, { month: 'short', year: 'numeric' });
  const week = written(reader, { weekday: 'long' });
  return (dimension, value) => (dimension === 'Month' ? month(`${value}-01`) : dimension === 'WeekDay' ? week(WEEK[Number(value)]!) : dimension === 'Status' ? Statuses[value] : dimension === 'Payment' ? Payments[value] : undefined);
}
