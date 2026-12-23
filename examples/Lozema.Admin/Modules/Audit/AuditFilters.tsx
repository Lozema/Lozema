/** @jsxImportSource react */
import { Button, DatePicker, Field, Icon, Select, TextInput } from '@lozema/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NO_FILTERS, writeFilters, type Filters, type Names } from './entries.ts';
import { say } from '../Shared/page.tsx';

export interface Person { UserId: number; Username: string }
const TYPING_MS = 300;

/** The filters work together. A day that is not right yet changes nothing. */
export function AuditFilters({ names, people, initial, onChange, onRefresh, more }: { names: Names; people: readonly Person[]; initial: Filters; onChange: (filters: Filters) => void; onRefresh: () => void; more: ReactNode }) {
  const [filters, setFilters] = useState(initial);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);
  const change = (part: Partial<Filters>, wait = 0) => {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => onChange(next), wait);
  };
  const list = (texts: Record<string, string>) => Object.entries(texts).map(([value, text]) => ({ value, text }));
  const title = (field: string) => say(`Db.Audit.AuditEntry.${field}`);
  return (
    <search className="host-filters">
      <Field label={say('Site.Audit.Search')}><TextInput type="search" start={<Icon name="search" />} placeholder={say('Site.Audit.SearchHint')} value={filters.q} onChange={q => change({ q }, TYPING_MS)} /></Field>
      <Field label={title('Username')}><Select items={people.map(p => ({ value: String(p.UserId), text: p.Username }))} value={filters.person} placeholder={say('Site.Audit.AllPeople')} onChange={person => change({ person })} /></Field>
      <Field label={title('Action')}><Select items={list(names.Actions)} value={filters.action} placeholder={say('Site.Audit.AllActions')} onChange={action => change({ action })} /></Field>
      <Field label={title('RecordType')}><Select items={Object.entries(names.Types).map(([value, { Name }]) => ({ value, text: Name }))} value={filters.type} placeholder={say('Site.Audit.AllTypes')} onChange={type => change({ type })} /></Field>
      <Field label={say('Site.Audit.From')}><DatePicker value={filters.from} max={filters.to ?? undefined} onChange={(from, problem) => { if (!problem) change({ from }); }} /></Field>
      <Field label={say('Site.Audit.To')}><DatePicker value={filters.to} min={filters.from ?? undefined} onChange={(to, problem) => { if (!problem) change({ to }); }} /></Field>
      <div className="host-filter-ends">
        <Button onClick={onRefresh}>{say('Site.Audit.Refresh')}</Button>
        {more}
        {writeFilters(filters) ? <Button variant="quiet" onClick={() => change(NO_FILTERS)}>{say('Site.Audit.Clear')}</Button> : null}
      </div>
    </search>
  );
}
