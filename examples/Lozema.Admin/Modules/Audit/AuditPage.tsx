/** @jsxImportSource react */
import { SidePanel, Toasts } from '@lozema/react';
import { gridPageInit, serviceCall, type ListResponse } from '@serenity-is/corelib';
import { useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { AuditFilters, type Person } from './AuditFilters.tsx';
import { AuditGrid } from './AuditGrid.tsx';
import { readFilters, writeFilters, type Entry, type Names } from './entries.ts';
import { ActionBadge, EntryDetails } from './EntryChange.tsx';
import { ExportMenu } from '../Shared/ExportMenu.tsx';
import { inPage, momentText, pageData, say } from '../Shared/page.tsx';

const names = pageData<Names>();
const filters = readFilters(location.search);

/** The entry that is open. The grid of the framework sets it, and React shows it. */
const opened = {
  entry: null as Entry | null,
  changed: () => { /* React puts its own function here. */ },
  set(entry: Entry | null) { opened.entry = entry; opened.changed(); },
  subscribe(changed: () => void) { opened.changed = changed; return () => { opened.changed = () => {}; }; },
};

const grid = new AuditGrid({ element: '#entries', names, filters, onOpen: opened.set });
gridPageInit(grid);

function OpenEntry() {
  const entry = useSyncExternalStore(opened.subscribe, () => opened.entry);
  return entry && (
    <SidePanel open title={say('Site.Audit.Details')} onClose={() => opened.set(null)}>
      <p><ActionBadge names={names} action={entry.Action} /></p>
      <p><span className="lz-num" dir="ltr">{momentText(entry.Time)}</span> · <bdi>{entry.Username ?? say('Site.Audit.Server')}</bdi></p>
      <EntryDetails names={names} entry={entry} />
    </SidePanel>
  );
}

const { Entities: people = [] } = await serviceCall<ListResponse<Person>>({ service: 'Audit/AuditEntry/People', request: {} });
createRoot(document.getElementById('filters')!).render(inPage(
  <>
    <AuditFilters names={names} people={people} initial={filters}
      onChange={next => { history.replaceState(null, '', location.pathname + writeFilters(next)); grid.filterBy(next); }}
      onRefresh={() => grid.refresh()} more={<ExportMenu service="Audit/AuditEntry/Export" request={() => grid.exportRequest()} />} />
    <OpenEntry />
    <Toasts />
  </>,
));
