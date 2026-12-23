/** @jsxImportSource react */
import { Button, Field, FilterBar, Select, Toasts } from '@lozema/react';
import { gridPageInit, type ListResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, pageData, say } from '../../Shared/page.tsx';
import { NO_FILTERS, readFilters, writeFilters, type Filters, type PageData, type Role } from '../people.ts';
import { PeopleGrid } from './PeopleGrid.tsx';
import { PersonPanel } from './PersonPanel.tsx';

const page = pageData<PageData>();
const initial = readFilters(location.search);
/** Set by React below. The grid of the framework calls it. */
const heard: { open?: (id: number) => void } = {};
const grid = new PeopleGrid({ element: '#list', filters: initial, onOpen: id => heard.open?.(id) });
gridPageInit(grid);
const text = (key: string) => say(`Site.People.${key}`);

function PeopleTop({ roles }: { roles: readonly Role[] }) {
  const [filters, setFilters] = useState(initial);
  const [opened, setOpened] = useState<number | 'new' | null>(null);
  useEffect(() => { heard.open = setOpened; }, []);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    history.replaceState(null, '', location.pathname + writeFilters(next));
    grid.filterBy(next);
  };
  return (
    <>
      <FilterBar search={filters.q} onSearch={q => change({ q })} placeholder={text('PeopleHint')} count={[filters.role, filters.status].filter(Boolean).length}
        onClear={() => change(NO_FILTERS)} tools={<Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('AddPerson')}</Button>}>
        <Field label={text('Role')}><Select items={roles.map(role => ({ value: String(role.RoleId), text: role.RoleName }))} value={filters.role} placeholder={text('AllRoles')} onChange={role => change({ role })} /></Field>
        <Field label={text('Status')}><Select items={[{ value: 'active', text: text('Active') }, { value: 'off', text: text('Off') }]} value={filters.status} placeholder={text('AllStatuses')} onChange={status => change({ status })} /></Field>
      </FilterBar>
      {opened === null ? null : <PersonPanel key={opened} page={page} roles={roles} id={opened === 'new' ? null : opened} onClose={() => setOpened(null)} onSaved={() => grid.refresh()} />}
      <Toasts />
    </>
  );
}

const { Entities: roles = [] } = await ask<ListResponse<Role>>('Administration/Role/List', { Sort: ['RoleName'] });
createRoot(document.getElementById('filters')!).render(inPage(<PeopleTop roles={roles} />));
