/** @jsxImportSource react */
import { Button, DatePicker, Field, FilterBar, Select, Skeleton } from '@lozema/react';
import type { GridField } from '@lozema/react/grid-tools';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { daysNeedArchive, NO_FILTERS, type Filters, type Names } from './entries.ts';
import { say, zone } from '../Shared/page.tsx';
import { ListQuery } from '../Shared/tools.tsx';

export const title = (field: string) => say(`Db.Audit.AuditEntry.${field}`);
const DaysChart = lazy(() => import('./DaysChart.tsx'));
export interface Person { UserId: number; Username: string }

/** The filters work together. A day that is not right yet changes nothing. */
export function AuditFilters({ names, fields, people, filters, onChange, onRefresh, more }: { names: Names; fields: readonly GridField[]; people: readonly Person[]; filters: Filters; onChange: (filters: Filters) => void; onRefresh: () => void; more: ReactNode }) {
  const [isByDay, setByDay] = useState(false);
  const change = (part: Partial<Filters>) => onChange({ ...filters, ...part });
  const needsArchive = daysNeedArchive(filters, zone);
  const list = (texts: Record<string, string>) => Object.entries(texts).map(([value, text]) => ({ value, text }));
  return (
    <>
      <FilterBar search={filters.q} query={<ListQuery fields={fields} value={filters.q} hint={say('Site.Audit.SearchHint')} onChange={change} />} count={[filters.person, filters.action, filters.type, filters.from, filters.to, filters.archive].filter(Boolean).length}
        onClear={() => change(NO_FILTERS)} tools={<><Button icon="refresh" onClick={onRefresh}>{say('Site.Audit.Refresh')}</Button>{more}</>}>
        <Field label={title('Username')}><Select items={people.map(p => ({ value: String(p.UserId), text: p.Username }))} value={filters.person} placeholder={say('Site.Audit.AllPeople')} onChange={person => change({ person })} /></Field>
        <Field label={title('Action')}><Select items={list(names.Actions)} value={filters.action} placeholder={say('Site.Audit.AllActions')} onChange={action => change({ action })} /></Field>
        <Field label={title('RecordType')}><Select items={Object.entries(names.Types).map(([value, { Name }]) => ({ value, text: Name }))} value={filters.type} placeholder={say('Site.Audit.AllTypes')} onChange={type => change({ type })} /></Field>
        <Field label={say('Site.Audit.From')}><DatePicker value={filters.from} max={filters.to ?? undefined} onChange={(from, problem) => { if (!problem) change({ from }); }} /></Field>
        <Field label={say('Site.Audit.To')}><DatePicker value={filters.to} min={filters.from ?? undefined} onChange={(to, problem) => { if (!problem) change({ to }); }} /></Field>
        {/* Older days bring the archive by themselves. */}
        <Field className="host-short" label={say('Site.Audit.Scope')}><Select items={[{ value: 'yes', text: say('Site.Audit.WithArchive') }]} value={needsArchive ? 'yes' : filters.archive} disabled={needsArchive} placeholder={say('Site.Audit.LastYear')} onChange={archive => change({ archive })} /></Field>
      </FilterBar>
      <details className="host-more-below" onToggle={event => setByDay(event.currentTarget.open)}>
        <summary>{say('Site.Audit.ByDay')}</summary>
        {isByDay ? <Suspense fallback={<Skeleton />}><DaysChart filters={filters} onDay={day => change({ from: day, to: day })} /></Suspense> : null}
      </details>
    </>
  );
}
