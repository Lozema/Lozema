/** @jsxImportSource react */
import { Button, Checkbox, CloseButton, Combobox, DatePicker, Dialog, ErrorSummary, Field, TextInput, type FormError } from '@lozema/react';
import { useEffect, useState } from 'react';
import { ask, Refusal, say } from '../../Shared/page.tsx';
import { everybody, may, page, type Person } from '../client.ts';
import { text as shared } from '../parts.tsx';
import type { CheckItem } from './client.ts';

const text = (key: string) => say(`Site.TaskChecklists.${key}`);
const fieldId = (field: string) => `check-item-${field}`;

/** The text of an item, whether the task needs it, and who does it until when. */
export default function ItemDialog({ item, onSaved, onClose }: { item: CheckItem; onSaved: () => void; onClose: () => void }) {
  const start = { Title: item.Title, IsRequired: item.IsRequired, AssigneeId: item.AssigneeId ?? null, DueDate: item.DueDate?.slice(0, 10) ?? null };
  const [values, setValues] = useState(start);
  const [isBadDate, setBadDate] = useState(false);
  const [people, setPeople] = useState<Person[]>([]);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  /* Without them the field still shows the person that is stored. */
  useEffect(() => { everybody().then(setPeople, () => {}); }, []);
  const change = (part: Partial<typeof start>) => setValues(now => ({ ...now, ...part }));
  const fail = (found: FormError[]) => { setErrors(found); setAttempt(count => count + 1); };
  const errorOf = (field: string) => errors.find(error => error.fieldId === fieldId(field))?.message;
  const save = async () => {
    const wrong = [...(values.Title.trim() ? [] : [{ fieldId: fieldId('Title'), message: text('ItemNeeded') }]), ...(isBadDate ? [{ fieldId: fieldId('DueDate'), message: text('BadDate') }] : [])];
    if (wrong.length) return fail(wrong);
    try {
      await ask('Tasks/Checklist/ChangeItem', { ItemId: item.ItemId, Version: item.Version, Item: values });
      onSaved();
    } catch (error) {
      const field = error instanceof Refusal && error.field && error.field in start ? fieldId(error.field) : undefined;
      fail([{ message: (error as Error).message, fieldId: field }]);
    }
  };
  /* Whoever may not give work to others still takes it themselves. */
  const offered = [...(item.AssigneeId ? [{ UserId: item.AssigneeId, Name: item.AssigneeName ?? '' }] : []), ...people.filter(person => person.UserId !== item.AssigneeId && (may('Assign') || person.UserId === page.Me))];
  return (
    <Dialog open size="sm" title={text('EditItem')} dirty={JSON.stringify(values) !== JSON.stringify(start)} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{shared('Save')}</Button></>}>
      <div className="task-form">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id={fieldId('Title')} label={text('Item')} required error={errorOf('Title')}><TextInput dir="auto" maxLength={300} value={values.Title} onChange={Title => change({ Title })} /></Field>
        <Checkbox label={text('IsRequired')} checked={values.IsRequired} onChange={IsRequired => change({ IsRequired })} />
        <Field id={fieldId('AssigneeId')} label={text('Assignee')} error={errorOf('AssigneeId')}><Combobox clearable items={offered.map(person => ({ value: String(person.UserId), text: person.Name }))} value={values.AssigneeId === null ? null : String(values.AssigneeId)} onChange={value => change({ AssigneeId: value === null ? null : Number(value) })} /></Field>
        <Field id={fieldId('DueDate')} label={text('Due')} error={errorOf('DueDate')}><DatePicker value={values.DueDate} onChange={(DueDate, wrong) => { change({ DueDate }); setBadDate(Boolean(wrong)); }} /></Field>
      </div>
    </Dialog>
  );
}
