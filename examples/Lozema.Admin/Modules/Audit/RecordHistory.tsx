/** @jsxImportSource react */
import { allOf } from '@lozema/bridge/lists';
import { useDateRule } from '@lozema/react/dynamic-dates';
import { Timeline, type TimelineEntry, type TimelineQuery } from '@lozema/react/timeline';
import type { ListResponse } from '@serenity-is/corelib';
import { useEffect, useMemo, useState } from 'react';
import { daysAsCriteria } from '../Shared/days.ts';
import { ask, say, zone } from '../Shared/page.tsx';
import { fieldName, type Entry, type Names } from './entries.ts';
import { ActionBadge, EntryChange } from './EntryChange.tsx';

const STEP = 20;
/** What can happen to a record that is still there. Others can have every action. */
const ACTIONS: Record<string, readonly string[]> = { 'Sales.Product': ['Insert', 'Update'] };

/** Who changed one record, newest first, from the audit log and its archive. A new `version` of the record reads it again. `level` is that of the days. */
export const RecordHistory = ({ type, id, ...rest }: { names: Names; type: string; id: number; version: number | undefined; level?: 2 | 3 }) => <History {...rest} type={type} of={String(id)} />;

/** What one person changed anywhere, newest first, with the archive. */
export const PersonHistory = ({ names, id }: { names: Names; id: number }) => <History names={names} of={String(id)} version={undefined} />;

/** Without a `type` the entry says which record was changed, because the person is known. */
const entryOf = (names: Names, entry: Entry, isOfRecord: boolean): TimelineEntry => {
  const { AuditEntryId, Time, Action, Username, RecordType, RecordName, RecordId, Changes } = entry;
  return {
    id: String(AuditEntryId), kind: Action, time: Time, actor: isOfRecord ? Username : undefined, icon: isOfRecord ? 'gear' : undefined,
    text: <><ActionBadge names={names} action={Action} /> <bdi>{isOfRecord ? Username ?? say('Site.Audit.Server') : `${names.Types[RecordType]?.Name ?? RecordType}: ${RecordName ?? RecordId}`}</bdi></>,
    /* What a new record began with is on its page. */
    detail: Action === 'Insert' || !Changes.length ? null : (
      <dl className="host-facts">
        {Changes.map((change, i) => (
          // oxlint-disable-next-line react/no-array-index-key -- the changes of an entry never change
          <div key={i}><dt>{fieldName(names, RecordType, change.Field)}</dt><dd><EntryChange names={names} entry={entry} change={change} wrap /></dd></div>
        ))}
      </dl>
    ),
  };
};

/** Without a `type`, `of` is the person who changed something. */
function History({ names, type, of, version, level = 2 }: { names: Names; type?: string; of: string; version: number | undefined; level?: 2 | 3 }) {
  const [query, setQuery] = useState<TimelineQuery>({ search: '', kinds: [], period: null });
  const [most, setMost] = useState(STEP);
  const [tries, setTries] = useState(0);
  const [found, setFound] = useState<ListResponse<Entry> | null>(null);
  /** The question that was answered last, or that failed. */
  const [answered, setAnswered] = useState({ question: '', hasFailed: false });
  const { from, to } = useDateRule(query.period);
  const criteria = allOf([query.kinds.length ? [['Action'], 'in', [query.kinds]] : undefined, daysAsCriteria('Time', from, to, zone)]);
  const filter = JSON.stringify({ EqualityFilter: type ? { RecordType: type, RecordId: of } : { UserId: of }, ContainsText: query.search, Criteria: criteria, WithArchive: true });
  const question = `${filter} ${most} ${version} ${tries}`;
  useEffect(() => {
    let isHere = true;
    ask<ListResponse<Entry>>('Audit/AuditEntry/List', { ...(JSON.parse(filter) as object), Take: most }).then(
      now => { if (isHere) { setFound(now); setAnswered({ question, hasFailed: false }); } },
      () => { if (isHere) setAnswered({ question, hasFailed: true }); },
    );
    return () => { isHere = false; };
  }, [filter, most, question]);

  const entries = useMemo(() => (found?.Entities ?? []).map(entry => entryOf(names, entry, type !== undefined)), [found, names, type]);
  const kinds = useMemo(() => ((type && ACTIONS[type]) || Object.keys(names.Actions)).map(id => ({ id, text: names.Actions[id] ?? id })), [names, type]);
  const isWaiting = answered.question !== question;
  const total = found?.TotalCount ?? 0;
  return (
    <Timeline
      level={level} label={say('Site.Audit.Entries')} entries={entries} kinds={kinds} total={total} placeholder={say('Site.Audit.SearchHint')}
      query={query} onQuery={next => { setQuery(next); setMost(STEP); }}
      loading={isWaiting && most === STEP} loadingMore={isWaiting} onRetry={!isWaiting && answered.hasFailed ? () => setTries(tries + 1) : undefined}
      onMore={total > entries.length ? () => setMost(most + STEP) : undefined}
      empty={<p>{say('Site.Audit.NothingYet')}</p>}
    />
  );
}
