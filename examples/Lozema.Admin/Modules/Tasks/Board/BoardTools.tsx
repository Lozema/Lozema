/** @jsxImportSource react */
import { Button, FilterBar, Icon, MenuButton, PopoverButton, Skeleton, type MenuEntry } from '@lozema/react';
import { resolveUrl } from '@serenity-is/corelib';
import { lazy, Suspense } from 'react';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ListQuery, ListViews } from '../../Shared/tools.tsx';
import type { Shown } from '../../Shared/views.ts';
import { may, newTask, page } from '../client.ts';
import { NO_FILTERS, writeFilters } from '../List/filters.ts';
import type { TaskGroup } from '../List/lines.ts';
import { text as listText } from '../List/listText.ts';
import QuickFilters from '../List/QuickFilters.tsx';
import { searchFields } from '../List/searchFields.ts';
import { text as shared } from '../parts.tsx';
import type { BoardLayout } from './boardLayout.ts';
import type { Division } from './boardState.ts';
import { text } from './boardText.ts';
import { readBoardFilters, writeBoardFilters, type BoardFilters } from './filters.ts';

const BoardSettings = lazy(() => import('./BoardSettings.tsx'));
const own = page.View!;
const fields = searchFields(own);
const LANE_NAMES = { assignee: listText('Assignee'), priority: listText('Priority'), project: listText('Project') };

interface Props {
  filters: BoardFilters;
  /** The saved view that is open. */
  view: number | null;
  layout: BoardLayout;
  division: Division;
  columns: readonly TaskGroup[];
  result: string | undefined;
  /** How many filters are set. */
  count: number;
  onChange: (part: Partial<BoardFilters>) => void;
  onClear: () => void;
  onView: (id: number | null, shown?: Shown) => void;
  onLayout: (part: Partial<BoardLayout>) => void;
}

/** Everything above the board: the search, the saved views, what the columns and lanes stand for, and the settings. */
export default function BoardTools({ filters, view, layout, division, columns, result, count, onChange, onClear, onView, onLayout }: Props) {
  const list = `${resolveUrl('~/tasks/all')}${writeFilters({ ...NO_FILTERS, q: filters.q, project: filters.project })}`;
  const laneItems: MenuEntry[] = ([null, 'assignee', 'priority', 'project'] as const).filter(one => one !== filters.by).map(one => ({ text: one ? LANE_NAMES[one] : text('NoLanes'), choice: 'one', checked: filters.lanes === one, onSelect: () => onChange({ lanes: one }) }));
  const columnItems: MenuEntry[] = (['status', 'assignee'] as const).map(one => ({ text: listText(one === 'status' ? 'Status' : 'Assignee'), choice: 'one', checked: filters.by === one, onSelect: () => onChange({ by: one, ...(filters.lanes === one ? { lanes: null } : {}) }) }));
  return (
    <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={listText('SearchHint')} onChange={({ q }) => onChange({ q })} />} result={result} count={count} onClear={onClear} tools={(
      <>
        {result ? <span className="lz-muted">{result}</span> : null}
        <ListViews list="board" data={own.Views} fields={fields} view={view} shown={{ address: writeBoardFilters(filters), sort: [] }} tidy={address => writeBoardFilters(readBoardFilters(address))} onView={onView} />
        <MenuButton icon="columns" label={text('ColumnsBy', listText(filters.by === 'status' ? 'Status' : 'Assignee'))} items={columnItems} />
        <MenuButton icon="list" label={filters.lanes ? text('LanesBy', LANE_NAMES[filters.lanes]) : text('Lanes')} items={laneItems} />
        <PopoverButton icon="gear" iconOnly label={text('Settings')}>{() => <Suspense fallback={<Skeleton />}><BoardSettings layout={layout} division={division} columns={columns} onChange={onLayout} /></Suspense>}</PopoverButton>
        <a className="lz-btn lz-btn-icon" href={list} title={listText('ToList')} aria-label={listText('ToList')}><Icon name="list" /></a>
        {may('Create') ? <PageActions><Button variant="main" icon="plus" onClick={() => newTask(filters.project ? { ProjectId: Number(filters.project) } : {})}>{shared('New')}</Button></PageActions> : null}
      </>
    )}>
      <QuickFilters fields={fields} hasStatus={filters.by !== 'status'} q={filters.q} project={filters.project} onChange={onChange} />
    </FilterBar>
  );
}
