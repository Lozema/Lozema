/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import type { ReactNode } from 'react';
import { TooNew, isTooNew } from '../description/TooNew';
import { FilterSet, useConditionFilters } from '../filter-set/filter-set';
import { SavedViews, type SavedViewsProps } from '../grid-tools/grid-tools';
import { Button, Callout, EmptyState, FilterBar, useReader } from '../index';
import { Pager } from '../simple-table/simple-table';
import { usualFilters, type SmartData } from './useSmartData';
import { wordsOf } from './words';

/** What the page does when people save views. The server keeps them, and checks who may. */
export interface SmartViews extends Pick<SavedViewsProps, 'onRename' | 'onRemove' | 'onFirst' | 'onFavorite' | 'canShare'> {
  /** Keeps the list under a new name, and gives the id that it got. */
  onCreate: (view: { name: string; shared: boolean; content: string }) => Promise<string>;
  onSave: (id: string, content: string) => Promise<unknown>;
}
export interface SmartFrameProps<Row> {
  /** From `useSmartData`. */
  data: SmartData<Row>;
  /** What the search finds, such as "Name or code". */
  placeholder?: string | undefined;
  /** Lets people save what they see. `useSmartData` gets the views themselves. */
  views?: SmartViews | undefined;
  /** At the end of the bar, such as an export. */
  tools?: ReactNode;
  /** How many records people may see on one page. */
  sizes?: readonly number[] | undefined;
  /** In place of the records when there are none at all. */
  empty?: ReactNode;
}

type BarProps<Row> = Pick<SmartFrameProps<Row>, 'data' | 'placeholder' | 'views' | 'tools'>;

function Bar<Row>({ data, placeholder, views, tools }: BarProps<Row>) {
  const reader = useReader();
  const words = wordsOf(reader);
  const { description, content, change } = data;
  const filters = useConditionFilters(data.filters, content.filters ?? [], next => change({ filters: next }));
  const own = views && data.views ? (
    <SavedViews
      {...views} views={data.views} current={data.view} first={data.firstView} changed={data.changed} onOpen={data.openView}
      onCreate={async view => data.openView(await views.onCreate({ ...view, content: data.saved }))}
      onSave={async id => { await views.onSave(id, data.saved); data.openView(id); }}
      onRemove={async id => { await views.onRemove(id); data.openView(null); }}
    />
  ) : null;
  const bar = {
    search: content.query ?? '', onSearch: (query: string) => change({ query }), placeholder, onClear: data.clear,
    result: data.busy ? undefined : words.found.replace('#', formatNumber(data.total, reader)),
    tools: <>{own}{tools}</>,
  };
  const usual = usualFilters(description);
  return (
    <>
      {filters.length ? <FilterSet {...bar} filters={filters} shown={content.shown ?? usual} usual={usual} onShown={shown => change({ shown })} /> : <FilterBar {...bar} count={0} />}
      {data.isPartial ? <Callout tone="warning" title={words.partial}>{words.partialText}</Callout> : null}
    </>
  );
}

/** Search, filters and saved views alone, from what the server says about the list. For a page whose charts and cards follow one set of filters, without a table. */
export function SmartFilters<Row>(bar: BarProps<Row>) {
  return isTooNew(bar.data.description) ? <TooNew /> : <div className="lz-smart"><Bar {...bar} /></div>;
}
export type SmartFiltersProps<Row> = BarProps<Row>;

/** Filters, views and pages around the records. The table, the list and the cards share it, so all ask in the same way. */
export function SmartFrame<Row>({ data, sizes, columns, tools, children, ...bar }: Omit<SmartFrameProps<Row>, 'empty'> & { columns?: ReactNode; children: ReactNode }) {
  if (isTooNew(data.description)) return <TooNew />;
  return (
    <div className="lz-smart">
      <Bar {...bar} data={data} tools={<>{columns}{tools}</>} />
      {children}
      {data.total && !data.error ? <Pager page={data.page} pageSize={data.pageSize} total={data.total} sizes={sizes} busy={data.busy} onChange={next => data.goTo(next.page, next.pageSize)} /> : null}
    </div>
  );
}

/** Nothing found is something else than nothing there. */
export function Nothing<Row>({ data, empty }: Pick<SmartFrameProps<Row>, 'data' | 'empty'>) {
  const words = wordsOf(useReader());
  return data.content.query || data.content.filters?.length ? <EmptyState kind="noResults" level={3} action={<Button onClick={data.clear}>{words.clear}</Button>} /> : empty ?? <EmptyState kind="noData" level={3} />;
}
