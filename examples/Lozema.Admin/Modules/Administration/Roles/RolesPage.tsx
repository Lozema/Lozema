/** @jsxImportSource react */
import { Button, Field, Icon, TextInput, Toasts } from '@lozema/react';
import { formatNumber } from '@lozema/core';
import { gridPageInit, stringFormat } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ListGrid } from '@lozema/bridge/list-grid';
import { PageActions } from '../../Shared/PageActions.tsx';
import { drawn, inPage, pageData, reader, say } from '../../Shared/page.tsx';
import type { PageData, Role } from '../people.ts';

const RolePeople = lazy(() => import('./RolePeople.tsx').then(part => ({ default: part.RolePeople })));
const RolePanel = lazy(() => import('./RolePanel.tsx'));
const TYPING_MS = 300;
const page = pageData<PageData>();
const heard: { open?: (id: number) => void; people?: (role: Role) => void } = {};
const text = (key: string) => say(`Site.People.${key}`);
const name = (field: string) => say(`Db.Administration.Role.${field}`);

class RolesGrid extends ListGrid<Role, string, { filters: string }> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Administration.RolesGrid');
  protected override getIdProperty() { return 'RoleId'; }
  protected override getService() { return 'Administration/Role'; }
  protected override getInitialTitle(): string { return text('Roles'); }
  protected override toRequest(words: string) { return { ContainsText: words.trim() }; }
  protected override phoneLines(): [string, string?][] { return [['RoleName', 'PeopleCount'], ['RoleKey']]; }
  protected override createColumns(): Column<Role>[] {
    return this.fit([
      { field: 'RoleName', name: name('RoleName'), width: 300, sortable: true, format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = item.RoleName;
        open.addEventListener('click', () => heard.open?.(item.RoleId));
        return open;
      } },
      { field: 'RoleKey', name: name('RoleKey'), width: 260, sortable: true, format: ({ item }) => drawn(<span dir="ltr">{item?.RoleKey}</span>) },
      { field: 'PeopleCount', name: name('PeopleCount'), width: 140, sortable: true, format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open lz-num';
        open.setAttribute('aria-haspopup', 'dialog');
        const count = formatNumber(item.PeopleCount ?? 0, reader);
        open.setAttribute('aria-label', `${count}: ${stringFormat(text('RolePeopleOpen'), item.RoleName)}`);
        open.textContent = count;
        open.addEventListener('click', () => heard.people?.(item));
        return open;
      } },
    ]);
  }
}
const grid = new RolesGrid({ element: '#list', filters: '' });
gridPageInit(grid);

function RolesTop() {
  const [words, setWords] = useState('');
  const [opened, setOpened] = useState<number | 'new' | null>(null);
  const [people, setPeople] = useState<Role | null>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { heard.open = setOpened; heard.people = setPeople; return () => clearTimeout(typing.current); }, []);
  return (
    <>
      <search className="host-filters">
        <Field label={text('Search')}><TextInput type="search" start={<Icon name="search" />} placeholder={text('RoleHint')} value={words} onChange={next => { setWords(next); clearTimeout(typing.current); typing.current = setTimeout(() => grid.filterBy(next), TYPING_MS); }} /></Field>
        <PageActions><div className="host-filter-ends"><Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('AddRole')}</Button></div></PageActions>
      </search>
      {opened === null ? null : <Suspense><RolePanel key={opened} page={page} id={opened === 'new' ? null : opened} onClose={() => setOpened(null)} onSaved={() => grid.refresh()} /></Suspense>}
      {people === null ? null : <Suspense><RolePeople role={people} ownId={page.OwnId} onClose={() => setPeople(null)} onChanged={() => grid.refresh()} /></Suspense>}
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('filters')!).render(inPage(<RolesTop />));
