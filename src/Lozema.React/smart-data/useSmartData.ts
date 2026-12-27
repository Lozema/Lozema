import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';
import { toCriteria, type Criteria, type FilterCondition, type FilterField } from '../conditions/conditions';
import type { SmartChoice } from '../description/shown';
import type { DescribedData, DescribedField } from '../description/types';
import type { SavedView } from '../grid-tools/SavedViews';
import { useTexts } from '../index';
import { CHANGED, subscribe } from '../overlays/useAddress';
import { readViewContent, writeViewContent, type ViewColumn, type ViewContent } from '../view-content/view-content';

/** What the server is asked for. The names are those of a list request of the admin framework, in small letters. */
export interface SmartRequest {
  search: string;
  /** The conditions as criteria, for `Criteria`. */
  criteria: Criteria | null;
  /** Such as `Price desc`. */
  sort: readonly string[];
  skip: number;
  take: number;
}
export interface SmartAnswer<Row> {
  rows: readonly Row[];
  /** All records that were found, on all pages. */
  total: number;
}
export interface SmartView extends SavedView {
  /** As `onCreate` and `onSave` gave it. */
  content: string;
}
export interface SmartDataOptions<Row> {
  /** What the server says about the list, for this person and in this language. */
  description: DescribedData;
  /** Brings one page of records. It runs again when something else is asked; the signal then stops the older request. */
  load: (request: SmartRequest, signal: AbortSignal) => Promise<SmartAnswer<Row>>;
  /** What can be chosen in a filter, by the names of the fields, where the server did not say it. */
  choices?: Readonly<Record<string, readonly SmartChoice[]>> | undefined;
  pageSize?: number | undefined;
  /** A name in the address, such as `list`. Filters, order, page and view then survive a reload, and the way back from a record. One name for each list of a page. */
  address?: string | undefined;
  views?: readonly SmartView[] | undefined;
  /** The view that the list opens with. */
  firstView?: string | null | undefined;
}
export interface SmartData<Row> {
  description: DescribedData;
  choicesOf: (field: DescribedField) => readonly SmartChoice[] | undefined;
  /** The fields that the server lets people filter by. */
  filters: readonly FilterField[];
  /** What the server is asked for now. A chart of the same records takes its search and criteria. */
  request: SmartRequest;
  /** What the list shows, with the parts that differ from the usual. */
  content: ViewContent;
  /** The same as a text, to be saved. */
  saved: string;
  change: (part: Partial<ViewContent>) => void;
  /** Takes the search and the filters away. */
  clear: () => void;
  rows: readonly Row[];
  total: number;
  page: number;
  pageSize: number;
  goTo: (page: number, pageSize: number) => void;
  busy: boolean;
  error: string | undefined;
  /** Asks again for the same, such as after a record was changed. */
  reload: () => void;
  views: readonly SmartView[] | undefined;
  /** The open view, or `null` for the usual list. */
  view: string | null;
  firstView: string | null;
  /** The list is no longer as its view has it. */
  changed: boolean;
  openView: (id: string | null) => void;
  /** The open view asks for something that this person may not see. */
  isPartial: boolean;
}

interface Asked {
  /** `null` while the list is as its view has it. */
  content: string | null;
  /** `null` before a view was chosen, and `''` for the usual list. */
  view: string | null;
  page: number;
}
const START: Asked = { content: null, view: null, page: 1 };
const isSame = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);

/** Such as `State desc`, from what the server says. */
const usualSort = ({ fields }: DescribedData) => fields.filter(one => one.sortOrder).toSorted((one, other) => Math.abs(one.sortOrder!) - Math.abs(other.sortOrder!)).map(one => (one.sortOrder! < 0 ? `${one.name} desc` : one.name));
export const usualFilters = ({ fields }: DescribedData) => fields.filter(one => one.filterable && one.filterFirst).map(one => one.name);
export const usualColumns = ({ fields }: DescribedData): ViewColumn[] => fields.map(one => ({ id: one.name, isShown: true }));

const typeOf = { text: 'text', longText: 'text', number: 'number', yesNo: 'yesNo', date: 'date', moment: 'date', choice: 'choice', other: null } as const;

const readAddress = (search: string, name: string): Asked => {
  const all = new URLSearchParams(search);
  const page = Number(all.get(`${name}-page`));
  return { content: all.get(name), view: all.get(`${name}-view`), page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
};
const writeAddress = (name: string, { content, view, page }: Asked) => {
  const url = new URL(window.location.href);
  for (const [key, value] of [[name, content], [`${name}-view`, view], [`${name}-page`, page > 1 ? String(page) : null]] as const) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  /* Back leads to the page before the list, not through every letter that was typed. */
  window.history.replaceState(window.history.state, '', url);
  window.dispatchEvent(new Event(CHANGED));
};

/** Keeps what a `SmartTable` or a `SmartList` asks for, and brings it from the server: search, filters, order, page and saved views. */
export function useSmartData<Row extends object>({ description, load, choices = {}, pageSize: firstSize = 20, address, views, firstView = null }: SmartDataOptions<Row>): SmartData<Row> {
  const texts = useTexts();
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => '');
  const [own, setOwn] = useState(START);
  const [pageSize, setPageSize] = useState(firstSize);
  const [again, setAgain] = useState(0);
  const [answer, setAnswer] = useState<SmartAnswer<Row> & { key: string; error?: string }>({ key: '', rows: [], total: 0 });

  const asked = address ? readAddress(search, address) : own;
  const ask = (part: Partial<Asked>) => {
    const next = { ...asked, page: 1, ...part };
    if (address) writeAddress(address, next);
    else setOwn(next);
  };

  const choicesOf = (field: DescribedField) => choices[field.name] ?? field.choices ?? undefined;
  const filters = description.fields.flatMap((field): FilterField[] => {
    const type = typeOf[field.kind];
    const items = choicesOf(field);
    return !field.filterable || !type || (type === 'choice' && !items) ? [] : [{ name: field.name, text: field.label, type, items }];
  });
  const known = { columns: description.fields.map(one => one.name), fields: filters, filters: filters.map(one => one.name) };
  const open = views?.find(one => one.id === (asked.view ?? firstView));
  const { content, isPartial } = readViewContent(asked.content ?? open?.content ?? '', known);
  const saved = writeViewContent(content);
  const change = (part: Partial<ViewContent>) => {
    const next = { ...content, ...part };
    /* What is as usual is not kept, so that a list that goes back to it counts as unchanged. */
    if (isSame(next.shown, usualFilters(description))) delete next.shown;
    if (isSame(next.columns, usualColumns(description))) delete next.columns;
    const text = writeViewContent(next);
    ask({ content: text === writeViewContent(readViewContent(open?.content ?? '', known).content) ? null : text });
  };

  const { page } = asked;
  const request: SmartRequest = {
    search: content.query?.trim() ?? '',
    criteria: toCriteria({ match: 'all', rules: (content.filters ?? []) as FilterCondition[] }, filters),
    sort: content.sort?.length ? content.sort : usualSort(description),
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
  const key = `${again} ${JSON.stringify(request)}`;
  const bring = useEffectEvent((forKey: string, signal: AbortSignal) => {
    load(request, signal).then(
      ({ rows, total }) => { if (!signal.aborted) setAnswer({ key: forKey, rows, total }); },
      (reason: unknown) => { if (!signal.aborted) setAnswer(before => ({ ...before, key: forKey, error: reason instanceof Error && reason.message ? reason.message : texts.loadFailed })); },
    );
  });
  useEffect(() => {
    const stop = new AbortController();
    bring(key, stop.signal);
    return () => stop.abort();
  }, [key]);

  return {
    description, choicesOf, filters, request, content, saved, change,
    clear: () => change({ query: undefined, filters: undefined }),
    rows: answer.rows, total: answer.total, page, pageSize,
    goTo: (next, size) => { setPageSize(size); ask({ page: next }); },
    busy: answer.key !== key,
    error: answer.key === key ? answer.error : undefined,
    reload: () => setAgain(again + 1),
    views, view: open?.id ?? null, firstView, changed: asked.content !== null, isPartial,
    openView: id => ask({ content: null, view: id ?? '' }),
  };
}
