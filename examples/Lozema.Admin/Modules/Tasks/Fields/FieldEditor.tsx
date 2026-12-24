/** @jsxImportSource react */
import { Button, Checkbox, ErrorSummary, Field, FormSection, IconButton, Select, SidePanel, TextInput, type FormError } from '@lozema/react';
import { useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { nameOf } from '../client.ts';
import { number } from '../parts.tsx';
import { stepped } from '../Projects/form.ts';
import { text, type FieldKind, type FieldsAnswer, type OwnField } from './ownFields.ts';

interface Choice { key: string; ChoiceId?: number; ArabicName: string; EnglishName: string }
interface Form { ArabicName: string; EnglishName: string; Kind: FieldKind; IsActive: boolean; Choices: Choice[] }
const idOf = (name: string) => `own-field-${name}`;
const newChoice = (): Choice => ({ key: crypto.randomUUID(), ArabicName: '', EnglishName: '' });
const formOf = (one: OwnField | null): Form => ({
  ArabicName: one?.ArabicName ?? '', EnglishName: one?.EnglishName ?? '', Kind: one?.Kind ?? 'text', IsActive: one?.IsActive ?? true,
  Choices: (one?.Choices ?? []).map(choice => ({ key: String(choice.ChoiceId), ChoiceId: choice.ChoiceId!, ArabicName: choice.ArabicName, EnglishName: choice.EnglishName ?? '' })),
});

export default function FieldEditor({ projectId, one, kinds, onSaved, onClose }: { projectId: number | undefined; one: OwnField | null; kinds: Record<FieldKind, string>; onSaved: (answer: FieldsAnswer) => void; onClose: () => void }) {
  const [saved] = useState(() => formOf(one));
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const isDirty = JSON.stringify(form) !== JSON.stringify(saved);
  const change = (part: Partial<Form>) => setForm(now => ({ ...now, ...part }));
  const choice = (key: string, part: Partial<Choice>) => change({ Choices: form.Choices.map(other => (other.key === key ? { ...other, ...part } : other)) });
  const fail = (all: FormError[]) => { setErrors(all); setAttempt(count => count + 1); };
  const errorOf = (name: string) => errors.find(error => error.fieldId === idOf(name))?.message;
  const save = async () => {
    const choices = form.Kind === 'choice' ? form.Choices : [];
    const wrong: FormError[] = [
      ...(form.ArabicName.trim() ? [] : [{ fieldId: idOf('ArabicName'), message: text('NameNeeded') }]),
      ...(form.Kind === 'choice' && !choices.length ? [{ message: text('ChoiceNeeded') }] : []),
      ...choices.filter(other => !other.ArabicName.trim()).map(other => ({ fieldId: idOf(other.key), message: text('ChoiceNeedsName') })),
    ];
    if (wrong.length) return fail(wrong);
    setBusy(true);
    try {
      return onSaved(await ask<FieldsAnswer>('Tasks/Field/Save', { ...(one ? { FieldId: one.FieldId, Version: one.Version } : {}), Entity: { ...(projectId ? { ProjectId: projectId } : {}), Kind: form.Kind, ArabicName: form.ArabicName, EnglishName: form.EnglishName, IsActive: form.IsActive, Choices: choices.map(({ ChoiceId, ArabicName, EnglishName }) => ({ ...(ChoiceId === undefined ? {} : { ChoiceId }), ArabicName, EnglishName })) } }));
    } catch (error) {
      fail([{ message: (error as Error).message, fieldId: error instanceof Refusal && error.field === 'ArabicName' ? idOf('ArabicName') : undefined }]);
      setBusy(false);
    }
  };
  return (
    <SidePanel open title={one ? text('EditOne', nameOf(one)) : text('New')} dirty={isDirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id={idOf('ArabicName')} label={text('ArabicName')} required error={errorOf('ArabicName')}><TextInput lang="ar" dir="rtl" maxLength={100} value={form.ArabicName} onChange={ArabicName => change({ ArabicName })} /></Field>
        <Field label={text('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={form.EnglishName} onChange={EnglishName => change({ EnglishName })} /></Field>
        <Field label={text('Kind')} hint={text('KindHint')}><Select<FieldKind> required disabled={one !== null} value={form.Kind} items={(Object.keys(kinds) as FieldKind[]).map(value => ({ value, text: kinds[value] }))} onChange={Kind => Kind && change({ Kind, Choices: Kind === 'choice' && !form.Choices.length ? [newChoice(), newChoice()] : form.Choices })} /></Field>
        <Checkbox label={text('IsActive')} hint={text('IsActiveHint')} checked={form.IsActive} onChange={IsActive => change({ IsActive })} />
        {form.Kind === 'choice' ? (
          <FormSection title={text('Choices')}>
            <div className="lz-wide">
              <ol className="setting-parts">{form.Choices.map((other, at) => {
                const called = nameOf(other) || text('Unnamed');
                return (
                  <li key={other.key} className="setting-fields">
                    <Field id={idOf(other.key)} label={text('ChoiceAt', number(at + 1))} required error={errorOf(other.key)}><TextInput lang="ar" dir="rtl" maxLength={100} value={other.ArabicName} onChange={ArabicName => choice(other.key, { ArabicName })} /></Field>
                    <Field label={text('ChoiceAtEnglish', number(at + 1))}><TextInput lang="en" dir="ltr" maxLength={100} value={other.EnglishName} onChange={EnglishName => choice(other.key, { EnglishName })} /></Field>
                    <span className="host-line">
                      <IconButton size="sm" variant="quiet" icon="up" label={text('UpOne', called)} disabled={at === 0} onClick={() => change({ Choices: stepped(form.Choices, at, -1) })} />
                      <IconButton size="sm" variant="quiet" icon="down" label={text('DownOne', called)} disabled={at === form.Choices.length - 1} onClick={() => change({ Choices: stepped(form.Choices, at, 1) })} />
                      <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', called)} onClick={() => change({ Choices: form.Choices.filter(item => item !== other) })} />
                    </span>
                  </li>
                );
              })}</ol>
              <Button size="sm" icon="plus" onClick={() => change({ Choices: [...form.Choices, newChoice()] })}>{text('AddChoice')}</Button>
            </div>
          </FormSection>
        ) : null}
      </div>
    </SidePanel>
  );
}
