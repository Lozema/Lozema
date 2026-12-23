/** @jsxImportSource react */
import { Button, Field, FilterBar, Select, Toasts } from '@lozema/react';
import { gridPageInit, type ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ListColumnFilters, ListQuery, ListViews, withAsked } from '../../Shared/tools.tsx';
import { useViews } from '../../Shared/useViews.ts';
import { openingOf, type Shown } from '../../Shared/views.ts';
import { ask, inPage, pageData, say } from '../../Shared/page.tsx';
import { NO_FILTERS, personFields, readFilters, writeFilters, type Filters, type PageData, type Role } from '../people.ts';
import { PeopleGrid, personTitle } from './PeopleGrid.tsx';

const page = pageData<PageData>();
const text = (key: string) => say(`Site.People.${key}`);
const fields = personFields(personTitle, text);
const opening = openingOf(location.search, page.Views!);
const filtersIn = (address: string) => withAsked(readFilters(address), fields);
const initial = await filtersIn(opening.address);
const PersonPanel = lazy(() => import('./PersonPanel.tsx'));
/** Set by React below. The grid of the framework calls it. */
const heard: { open?: (id: number) => void } = {};
const grid = new PeopleGrid({ element: '#list', filters: initial, onOpen: id => heard.open?.(id) });
grid.prepare(initial, opening.sort);
gridPageInit(grid);

function PeopleTop({ roles }: { roles: readonly Role[] }) {
  const [filters, setFilters] = useState(initial);
  const [opened, setOpened] = useState<number | 'new' | null>(null);
  useEffect(() => { heard.open = setOpened; }, []);
  const { view, sort, setSort, keep } = useViews(grid, opening);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    keep(writeFilters(next));
    grid.filterBy(next);
  };
  const openView = async (id: number | null, shown?: Shown) => {
    const next = shown ? await filtersIn(shown.address) : filters;
    keep(writeFilters(next), id);
    if (!shown) return;
    setFilters(next);
    setSort(shown.sort);
    grid.prepare(next, shown.sort);
    grid.filterBy(next);
  };
  return (
    <>
      <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={text('PeopleHint')} onChange={change} />} count={[filters.role, filters.status].filter(Boolean).length}
        onClear={() => change(NO_FILTERS)} tools={(
          <>
            <ListViews list="people" data={page.Views!} fields={fields} view={view} shown={{ address: writeFilters(filters), sort }} tidy={address => writeFilters(readFilters(address))} onView={(id, shown) => void openView(id, shown)} />
            <Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('AddPerson')}</Button>
          </>
        )}>
        <Field label={text('Role')}><Select items={roles.map(role => ({ value: String(role.RoleId), text: role.RoleName }))} value={filters.role} placeholder={text('AllRoles')} onChange={role => change({ role })} /></Field>
        <Field label={text('Status')}><Select items={[{ value: 'active', text: text('Active') }, { value: 'off', text: text('Off') }]} value={filters.status} placeholder={text('AllStatuses')} onChange={status => change({ status })} /></Field>
      </FilterBar>
      {opened === null ? null : <Suspense><PersonPanel key={opened} page={page} roles={roles} id={opened === 'new' ? null : opened} onClose={() => setOpened(null)} onSaved={() => grid.refresh()} /></Suspense>}
      <ListColumnFilters grid={grid} fields={fields} asked={filters.asked} onChange={change} />
      <Toasts />
    </>
  );
}

const { Entities: roles = [] } = await ask<ListResponse<Role>>('Administration/Role/List', { Sort: ['RoleName'] });
createRoot(document.getElementById('filters')!).render(inPage(<PeopleTop roles={roles} />));
