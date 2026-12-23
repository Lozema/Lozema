/** @jsxImportSource react */
import { Button, Field, Icon, Select, TextInput, Toasts } from '@lozema/react';
import { gridPageInit, type ListResponse } from '@serenity-is/corelib';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, pageData, say } from '../../Shared/page.tsx';
import { NO_FILTERS, readFilters, writeFilters, type Filters, type PageData, type Role } from '../people.ts';
import { PeopleGrid } from './PeopleGrid.tsx';
import { PersonPanel } from './PersonPanel.tsx';

const TYPING_MS = 300;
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
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { heard.open = setOpened; return () => clearTimeout(typing.current); }, []);
  const change = (part: Partial<Filters>, wait = 0) => {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => { history.replaceState(null, '', location.pathname + writeFilters(next)); grid.filterBy(next); }, wait);
  };
  return (
    <>
      <search className="host-filters">
        <Field label={text('Search')}><TextInput type="search" start={<Icon name="search" />} placeholder={text('PeopleHint')} value={filters.q} onChange={q => change({ q }, TYPING_MS)} /></Field>
        <Field label={text('Role')}><Select items={roles.map(role => ({ value: String(role.RoleId), text: role.RoleName }))} value={filters.role} placeholder={text('AllRoles')} onChange={role => change({ role })} /></Field>
        <Field label={text('Status')}><Select items={[{ value: 'active', text: text('Active') }, { value: 'off', text: text('Off') }]} value={filters.status} placeholder={text('AllStatuses')} onChange={status => change({ status })} /></Field>
        <div className="host-filter-ends">
          {writeFilters(filters) ? <Button variant="quiet" onClick={() => change(NO_FILTERS)}>{text('Clear')}</Button> : null}
          <Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('AddPerson')}</Button>
        </div>
      </search>
      {opened === null ? null : <PersonPanel key={opened} page={page} roles={roles} id={opened === 'new' ? null : opened} onClose={() => setOpened(null)} onSaved={() => grid.refresh()} />}
      <Toasts />
    </>
  );
}

const { Entities: roles = [] } = await ask<ListResponse<Role>>('Administration/Role/List', { Sort: ['RoleName'] });
createRoot(document.getElementById('filters')!).render(inPage(<PeopleTop roles={roles} />));
