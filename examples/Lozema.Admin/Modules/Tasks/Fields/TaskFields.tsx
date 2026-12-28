/** @jsxImportSource react */
import { Button, Callout, Combobox, DatePicker, EmptyState, ErrorSummary, Field, NumberInput, Select, showToast, Skeleton, TextInput, type ComboItem, type FormError } from '@lozema/react';
import { formatDate, formatNumber } from '@lozema/core';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, reader, Refusal } from '../../Shared/page.tsx';
import { everybody, nameOf } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';
import { text as shared } from '../parts.tsx';
import { text, type OwnField } from './ownFields.ts';

type Value = string | number | boolean | null;
type Values = Record<string, Value>;
interface Answer extends ServiceResponse { Fields: OwnField[]; Values: Values; People: Record<string, string> }
const idOf = (field: OwnField) => `own-${field.FieldId}`;

function shown(field: OwnField, value: Value | undefined, people: Record<string, string>): string {
  if (value === undefined || value === null) return text('Empty');
  switch (field.Kind) {
    case 'choice': { const choice = field.Choices.find(one => one.ChoiceId === value); return choice ? nameOf(choice) : ''; }
    case 'person': return people[String(value)] ?? `#${value}`;
    case 'yesno': return text(value ? 'Yes' : 'No');
    case 'date': return formatDate(String(value), reader);
    case 'number': return formatNumber(Number(value), reader, { maximumFractionDigits: 4 });
    default: return String(value);
  }
}

function OneInput({ field, value, people, onChange }: { field: OwnField; value: Value; people: readonly ComboItem[]; onChange: (value: Value, isWrong?: boolean) => void }) {
  switch (field.Kind) {
    case 'choice': return <Select value={value === null ? null : String(value)} placeholder={text('Empty')} items={field.Choices.map(one => ({ value: String(one.ChoiceId), text: nameOf(one) }))} onChange={next => onChange(next === null ? null : Number(next))} />;
    case 'person': return <Combobox clearable items={people} value={value === null ? null : String(value)} onChange={next => onChange(next === null ? null : Number(next))} />;
    case 'yesno': return <Select value={value === null ? null : value ? 'yes' : 'no'} placeholder={text('Empty')} items={[{ value: 'yes', text: text('Yes') }, { value: 'no', text: text('No') }]} onChange={next => onChange(next === null ? null : next === 'yes')} />;
    case 'date': return <DatePicker value={value as string | null} onChange={(next, problem) => onChange(next, problem !== null)} />;
    case 'number': return <NumberInput decimals={4} value={value as number | null} onChange={(next, problem) => onChange(next, problem !== null)} />;
    default: return <TextInput maxLength={1000} value={(value as string | null) ?? ''} onChange={next => onChange(next || null)} />;
  }
}

/** The values of the fields that the company or the project added to this task. */
export default function TaskFields({ task: { Entity: { TaskId, Version, ProjectId: projectId }, Rights: { MayEdit: mayEdit } }, reload }: PartProps) {
  const [found, setFound] = useState<Answer>();
  const [typed, setTyped] = useState<Values>({});
  const [wrong, setWrong] = useState<readonly number[]>([]);
  const [people, setPeople] = useState<ComboItem[]>([]);
  const [problem, setProblem] = useState<string>();
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [turn, setTurn] = useState(0);
  const [isBusy, setBusy] = useState(false);
  useEffect(() => {
    let isWanted = true;
    ask<Answer>('Tasks/Field/OfTask', { TaskId }).then(answer => { if (isWanted) { setFound(answer); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- another version, project or turn asks again
  }, [TaskId, Version, projectId, turn]);
  const needsPeople = mayEdit && Boolean(found?.Fields.some(field => field.Kind === 'person'));
  useEffect(() => { if (needsPeople) everybody().then(all => setPeople(all.map(one => ({ value: String(one.UserId), text: one.Name }))), () => {}); }, [needsPeople]);
  if (problem) return <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout>;
  if (!found) return <Skeleton shape="record" />;
  if (!found.Fields.length) return <EmptyState kind="noData" level={3} title={text('NoneOnTask')} text={text('NoneOnTaskText')} />;
  const valueOf = (field: OwnField): Value => (field.FieldId in typed ? typed[field.FieldId]! : found.Values[field.FieldId] ?? null);
  if (!mayEdit) return <dl className="host-facts">{found.Fields.map(field => <div key={field.FieldId}><dt>{nameOf(field)}</dt><dd><bdi>{shown(field, found.Values[field.FieldId], found.People)}</bdi></dd></div>)}</dl>;
  const changed = found.Fields.filter(field => valueOf(field) !== (found.Values[field.FieldId] ?? null));
  const fail = (all: FormError[]) => { setErrors(all); setAttempt(count => count + 1); };
  const save = async () => {
    const unread = found.Fields.filter(field => wrong.includes(field.FieldId));
    if (unread.length) return fail(unread.map(field => ({ fieldId: idOf(field), message: text('NotReadable', nameOf(field)) })));
    setBusy(true);
    try {
      setFound(await ask<Answer>('Tasks/Field/SetValues', { TaskId, Version, Values: Object.fromEntries(changed.map(field => [field.FieldId, valueOf(field)])) }));
      setTyped({});
      setErrors([]);
      showToast(text('ValuesSaved'));
      reload();
    } catch (error) {
      const isOld = error instanceof Refusal && error.code === 'ConcurrencyConflict';
      const of = error instanceof Refusal && error.field?.startsWith('Own:') ? `own-${error.field.slice(4)}` : undefined;
      fail([{ message: isOld ? text('Changed') : (error as Error).message, fieldId: of }]);
      if (isOld) reload();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="host-fields">
      <ErrorSummary errors={errors} attempt={attempt} />
      {found.Fields.map(field => (
        <Field key={field.FieldId} id={idOf(field)} label={nameOf(field)} error={errors.find(error => error.fieldId === idOf(field))?.message}>
          <OneInput field={field} value={valueOf(field)} people={people} onChange={(value, isWrong = false) => { setTyped(now => ({ ...now, [field.FieldId]: value })); setWrong(now => [...now.filter(id => id !== field.FieldId), ...(isWrong ? [field.FieldId] : [])]); }} />
        </Field>
      ))}
      <div className="host-line"><Button variant="main" busy={isBusy} disabled={!changed.length && !wrong.length} onClick={save}>{text('Save')}</Button></div>
    </div>
  );
}
