/** @jsxImportSource react */
import { Badge, ValueChange, type Tone } from '@lozema/react';
import { say } from '../Shared/page.tsx';
import { fieldName, valueName, type Entry, type FieldChange, type Names } from './entries.ts';

const TONES: Record<string, Tone> = { Insert: 'success', Update: 'info', Delete: 'danger' };
export const ActionBadge = ({ names, action }: { names: Names; action: string }) => <Badge tone={TONES[action] ?? 'warning'}>{names.Actions[action] ?? action}</Badge>;

/** One field before and after, with the same component as every other page (F-002). */
export function EntryChange({ names, entry, change, wrap }: { names: Names; entry: Entry; change: FieldChange; wrap?: boolean }) {
  const named = (value: string | number | boolean | undefined) => value !== undefined && valueName(names, entry.RecordType, change, value) !== null;
  const isNamed = named(change.Old) || named(change.New);
  return (
    <ValueChange
      /* A new record had no value before. */
      before={entry.Action === 'Insert' ? undefined : (change.Old ?? null)}
      after={change.New ?? null}
      type={isNamed || change.Type === 'yesNo' ? 'text' : change.Type}
      format={isNamed ? value => valueName(names, entry.RecordType, change, value) ?? String(value) : undefined}
      wrap={wrap}
    />
  );
}

/** Everything that an entry holds. */
export function EntryDetails({ names, entry }: { names: Names; entry: Entry }) {
  return (
    <>
      <dl className="host-facts">
        {([['RecordType', names.Types[entry.RecordType]?.Name ?? entry.RecordType], ['RecordName', entry.RecordName], ['RecordId', entry.RecordId], ['IPAddress', entry.IPAddress], ['RequestId', entry.RequestId]] as const).map(([field, value]) => value ? (
          <div key={field}>
            <dt>{say(`Db.Audit.AuditEntry.${field}`)}</dt>
            <dd><bdi>{value}</bdi></dd>
          </div>
        ) : null)}
      </dl>
      {entry.Changes.length === 0 ? <p>{say('Site.Audit.NoValues')}</p> : (
        <table className="host-changes">
          <thead>
            <tr><th scope="col">{say('Site.Audit.Field')}</th><th scope="col">{say('Site.Audit.Change')}</th></tr>
          </thead>
          <tbody>
            {entry.Changes.map((change, i) => (
              // oxlint-disable-next-line react/no-array-index-key -- the changes of an entry never change, and a field can come twice
              <tr key={i}><th scope="row">{fieldName(names, entry.RecordType, change.Field)}</th><td><EntryChange names={names} entry={entry} change={change} wrap /></td></tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
