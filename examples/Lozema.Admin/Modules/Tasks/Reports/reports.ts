import { formatDate, formatNumber, type Reader } from '@lozema/core';

export type Unit = 'count' | 'percent' | 'hours' | 'minutes' | 'days';
export interface Named { Key: string; Name: string }
/** ReportAbout, ReportFound and the rest of TaskReportEndpoint.cs. */
export interface About { Key: string; Name: string; Formula: string; By: Named[]; OverPeriod: boolean; NeedsProject: boolean }
export interface Column { Key: string; Name: string; Unit: Unit }
export interface Row { Key: string; Name: string; From?: string; To?: string; Values: (number | null)[] }
export interface Found { Columns: Column[]; Rows: Row[]; Total: (number | null)[]; LeftOut: number }

/** What the reader asked for. It stands in the address, so a report can be sent to somebody, who sees it with their own rights. */
export interface Asked {
  report: string;
  by: string | null;
  from: string | null;
  to: string | null;
  project: string | null;
  team: string | null;
  person: string | null;
  priority: string | null;
  /** The number whose tasks are open: a column, and the key of a row, or null for all rows. */
  measure: string | null;
  row: string | null;
}
const PARTS = ['report', 'by', 'from', 'to', 'project', 'team', 'person', 'priority', 'measure', 'row'] as const;
const FORMS: Partial<Record<(typeof PARTS)[number], RegExp>> = { from: /^\d{4}-\d\d-\d\d$/, to: /^\d{4}-\d\d-\d\d$/, project: /^\d{1,9}$/, team: /^\d{1,9}$/, person: /^\d{1,9}$/ };
export const FIRST = 'completion';

export function readAsked(address: string): Asked {
  const given = new URLSearchParams(address);
  const asked = Object.fromEntries(PARTS.map(part => { const value = given.get(part); return [part, value !== null && (FORMS[part]?.test(value) ?? true) ? value : null]; })) as unknown as Asked;
  return { ...asked, report: asked.report || FIRST };
}
/** With the other parts of an address as they are, such as an open task. */
export function writeAsked(asked: Asked, address = ''): string {
  const next = new URLSearchParams(address);
  for (const part of PARTS) {
    const value = part === 'report' && asked.report === FIRST ? null : asked[part];
    if (value === null) next.delete(part); else next.set(part, value);
  }
  const text = next.toString();
  return text ? `?${text}` : '';
}

/** The request for Report/Read, Report/Export and, with the number, for the list of its tasks. */
export function requestOf(asked: Asked, about: About) {
  const id = (value: string | null) => (value === null ? undefined : Number(value));
  const equal = Object.fromEntries(Object.entries({ ProjectId: id(asked.project), TeamId: id(asked.team), Priority: asked.priority ?? undefined }).filter(([, value]) => value !== undefined));
  const by = about.By.some(one => one.Key === asked.by) ? asked.by! : about.By[0]!.Key;
  const Report = { Key: about.Key, By: by, ...(about.OverPeriod && asked.from && asked.to ? { From: asked.from, To: asked.to } : {}) };
  return { EqualityFilter: equal, Filter: { Report, ...(asked.person ? { PersonId: Number(asked.person) } : {}) } };
}

/** Rounded as in the file of the report. Minutes are shown as hours, because an estimate of 1,250 minutes says little. */
export function figure(value: number | null, unit: Unit, reader: Reader, text: (key: string, ...values: string[]) => string): string {
  if (value === null) return '—';
  const short = (number: number) => formatNumber(number, reader, { maximumFractionDigits: 1 });
  switch (unit) {
    case 'percent': return `${short(value)}%`;
    case 'hours': return text('Hours', short(value));
    case 'minutes': return text('Hours', short(value / 60));
    case 'days': return text('Days', short(value));
    default: return short(value);
  }
}

export const nameOfRow = (row: Row, reader: Reader, text: (key: string, ...values: string[]) => string): string =>
  !row.From ? row.Name : row.From === row.To || !row.To ? formatDate(row.From, reader) : text('FromTo', formatDate(row.From, reader), formatDate(row.To, reader));

const MOST_COLUMNS = 16;
/** The numbers of the first unit can stand on one axis. Many names beside each other cannot be read, then the table is enough. */
export function pictureOf({ Columns: columns, Rows: rows }: Found, by: string): { isTime: boolean; at: number[] } | null {
  const isTime = by === 'time';
  if (rows.length < 2 || (!isTime && rows.length > MOST_COLUMNS)) return null;
  const at = columns.map((_, i) => i).filter(i => columns[i]!.Unit === columns[0]!.Unit).slice(0, 5);
  return rows.some(row => at.some(i => row.Values[i])) ? { isTime, at } : null;
}
