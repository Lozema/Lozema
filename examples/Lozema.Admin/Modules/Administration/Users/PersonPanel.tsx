/** @jsxImportSource react */
import { Button, Callout, ConfirmDialog, CopyButton, EmailInput, ErrorSummary, Field, FormSection, MultiSelect, PasswordInput, PasswordStrength, Select, showToast, SidePanel, Switch, TextInput } from '@lozema/react';
import { SmartForm, useSmartForm, type DescribedData, type SmartControl } from '@lozema/react/smart-form';
import { resolveUrl, stringFormat, type ListResponse, type RetrieveResponse, type SaveResponse, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useEffectEvent, useState } from 'react';
import { valuesOf } from '../../Shared/forms.ts';
import { ask, Refusal, say } from '../../Shared/page.tsx';
import { usePasswordAgain } from '../../Shared/passwordAgain.tsx';
import { sameRights, sameSet, type PageData, type Person, type Role } from '../people.ts';
import { accountChanges, isChanged, NEW_PERSON, type PersonForm } from '../personForm.ts';
import { RoleChoice } from './RoleChoice.tsx';

interface RightsResponse extends ServiceResponse { Rights: Record<string, boolean> }

async function read(id: number, description: DescribedData): Promise<{ form: PersonForm; hasSecondStep: boolean }> {
  const [person, roles, warehouses, rights] = await Promise.all([
    ask<RetrieveResponse<Person>>('Administration/User/Retrieve', { EntityId: id }),
    ask<ListResponse<number>>('Administration/UserRole/List', { UserId: id }),
    ask<ListResponse<number>>('Administration/UserWarehouse/List', { UserId: id }),
    ask<RightsResponse>('Administration/UserPermission/List', { UserId: id }),
  ]);
  const { IsActive, HasSecondFactor } = person.Entity!;
  return {
    form: { Account: valuesOf(description, person.Entity), Password: '', IsActive: IsActive === 1, Roles: roles.Entities ?? [], Warehouses: warehouses.Entities ?? [], Rights: rights.Rights },
    hasSecondStep: HasSecondFactor === true,
  };
}

const text = (key: string) => say(`Site.People.${key}`);
const PASSWORD = 'person-Password';
const copy = ({ field, value }: SmartControl) => typeof value === 'string' && value ? <CopyButton value={value} label={stringFormat(text('Copy'), field.label)} /> : undefined;
/** The usual controls, with a button that copies what stands in them. */
const CONTROLS = {
  Username: (control: SmartControl) => <TextInput dir="ltr" autoComplete="off" autoCapitalize="off" spellCheck={false} value={String(control.value ?? '')} onChange={value => control.onChange(value)} end={copy(control)} />,
  Email: (control: SmartControl) => <EmailInput autoComplete="off" value={String(control.value ?? '')} onChange={value => control.onChange(value)} end={copy(control)} />,
};

/** The account of one person, the roles, and the rights besides them. Without an id it adds a person. The plain fields come from `UserForm` in C#. */
export default function PersonPanel({ page, roles, id, onClose, onSaved }: { page: PageData; roles: readonly Role[]; id: number | null; onClose: () => void; onSaved: () => void }) {
  const description = page.Form!;
  const [saved, setSaved] = useState<{ id: number | null; form: PersonForm } | null>(id === null ? { id, form: { ...NEW_PERSON, Account: valuesOf(description) } } : null);
  const [rest, setRest] = useState(NEW_PERSON);
  const account = useSmartForm(description, valuesOf(description), { id: 'person', isNew: (saved ? saved.id : id) === null });
  const form: PersonForm = { ...rest, Account: account.values };
  const [passwordError, setPasswordError] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const [hasSecondStep, setSecondStep] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const { withPassword, dialog } = usePasswordAgain();
  const begin = useEffectEvent((own: number, found: Awaited<ReturnType<typeof read>>) => { setSaved({ id: own, form: found.form }); setRest(found.form); account.reset(found.form.Account); setSecondStep(found.hasSecondStep); });
  const refuse = useEffectEvent((error: Error) => account.refuse({ '': error.message }));
  useEffect(() => {
    let isHere = true;
    if (id !== null) read(id, description).then(found => { if (isHere) begin(id, found); }, (error: Error) => { if (isHere) refuse(error); });
    return () => { isHere = false; };
  }, [id, description]);
  const isOwn = id === page.OwnId;
  const rules = page.PasswordRules.map(({ Text, Pattern }) => ({ text: Text, test: (password: string) => new RegExp(Pattern).test(password) }));
  const change = (part: Partial<Omit<PersonForm, 'Account'>>) => setRest(now => ({ ...now, ...part }));
  const errors = [...account.errors, ...(passwordError ? [{ fieldId: PASSWORD, message: passwordError }] : [])];

  /* Four services. What one of them saved is remembered, so trying again after a failure does not add the person twice. */
  const save = async () => {
    if (!saved) return;
    const isPasswordMissing = saved.id === null && !form.Password;
    setPasswordError(isPasswordMissing ? text('PasswordNeeded') : undefined);
    if (!account.check() || isPasswordMissing) return isPasswordMissing ? account.refuse({}) : undefined;
    setBusy(true);
    let { id: savedId, form: base } = saved;
    try {
      const changes = accountChanges(base, form, savedId === null);
      if (changes) {
        const answer = await withPassword(() => ask<SaveResponse>(`Administration/User/${savedId === null ? 'Create' : 'Update'}`, { ...(savedId === null ? {} : { EntityId: savedId }), Entity: changes }));
        savedId ??= Number(answer.EntityId);
        base = { ...form, Password: '', IsActive: base.IsActive && savedId === null ? true : form.IsActive, Roles: base.Roles, Warehouses: base.Warehouses, Rights: base.Rights };
      }
      if (!sameSet(base.Roles, form.Roles)) {
        await withPassword(() => ask('Administration/UserRole/Update', { UserId: savedId, Roles: form.Roles }));
        base = { ...base, Roles: form.Roles };
      }
      if (!sameSet(base.Warehouses, form.Warehouses)) {
        await withPassword(() => ask('Administration/UserWarehouse/Update', { UserId: savedId, Warehouses: form.Warehouses }));
        base = { ...base, Warehouses: form.Warehouses };
      }
      if (!sameRights(base.Rights, form.Rights)) await withPassword(() => ask('Administration/UserPermission/Update', { UserId: savedId, Rights: form.Rights }));
      showToast(text('Saved'));
      onSaved();
      onClose();
    } catch (error) {
      setSaved({ id: savedId, form: base });
      if (savedId !== saved.id) { change({ Password: '' }); onSaved(); }
      const [field, { message }] = [error instanceof Refusal && error.field ? error.field : '', error as Error];
      if (field === 'Password') { setPasswordError(message); account.refuse({}); }
      else account.refuse({ [field in form.Account ? field : '']: message });
      setBusy(false);
    }
  };

  const turnOff = async () => {
    await withPassword(() => ask('Administration/User/TurnOffSecondStep', { UserId: id }));
    setSecondStep(false);
    setAsking(false);
    showToast(text('SecondStepIsOff'));
    onSaved();
  };

  const isDirty = saved !== null && isChanged(saved.form, form);
  const setRight = (key: string, choice: string | null) => {
    const { [key]: _, ...others } = form.Rights;
    change({ Rights: choice ? { ...others, [key]: choice === 'given' } : others });
  };
  return (
    <SidePanel open width="34rem" title={id === null ? text('AddPerson') : String(saved?.form.Account['DisplayName'] ?? '')} dirty={isDirty} onClose={onClose}
      footer={<Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={account.attempt} />
        {isOwn ? <Callout title={text('OwnAccount')} /> : null}
        {id === null ? null : <p><a className="lz-link" href={resolveUrl(`~/people/${id}/activity`)}>{say('Site.Activity.Title')}</a></p>}
        <FormSection title={text('Account')}>
          <SmartForm {...account.props} names={description.fields.map(field => field.name)} controls={CONTROLS} />
          {isOwn ? null : (
            <Field id={PASSWORD} label={text(saved?.id === null ? 'FirstPassword' : 'NewPassword')} required={saved?.id === null} hint={text(saved?.id === null ? 'PasswordHint' : 'NewPasswordHint')} error={passwordError}>
              <PasswordInput autoComplete="new-password" value={form.Password} onChange={Password => { change({ Password }); setPasswordError(undefined); }} />
              {saved?.id === null || form.Password ? <PasswordStrength value={form.Password} rules={rules} /> : null}
            </Field>
          )}
          {isOwn || saved?.id === null ? null : <Switch label={text('Active')} hint={text('ActiveHint')} checked={form.IsActive} onChange={IsActive => change({ IsActive })} />}
          {hasSecondStep && !isOwn ? <div className="lz-wide"><p>{text('SecondStepOn')}</p><Button onClick={() => setAsking(true)}>{text('TurnOffSecondStep')}</Button></div> : null}
        </FormSection>
        <RoleChoice disabled={isOwn} roles={roles} value={form.Roles} onChange={Roles => change({ Roles })} />
        <Field label={text('Warehouses')} hint={text('WarehousesHint')}>
          <MultiSelect disabled={isOwn} maxShown={6} items={Object.entries(page.Warehouses ?? {}).map(([value, label]) => ({ value, text: label }))} value={form.Warehouses.map(String)} onChange={chosen => change({ Warehouses: chosen.map(Number) })} />
        </Field>
        {isOwn ? null : (
          <FormSection title={text('OwnRights')} description={text('OwnRightsHelp')} collapsible defaultOpen={false}>
            {page.Groups.flatMap(group => Object.entries(group.Rights)).map(([key, label]) => (
              <Field key={key} label={label}><Select items={[{ value: 'given', text: text('Given') }, { value: 'refused', text: text('Refused') }]} placeholder={text('FromRoles')}
                value={key in form.Rights ? (form.Rights[key] ? 'given' : 'refused') : null} onChange={choice => setRight(key, choice)} /></Field>
            ))}
          </FormSection>
        )}
      </div>
      <ConfirmDialog open={isAsking} danger title={stringFormat(text('TurnOffQuestion'), String(saved?.form.Account['DisplayName'] ?? ''))} confirmText={text('TurnOffSecondStep')} cancelText={text('KeepSecondStep')} onCancel={() => setAsking(false)} onConfirm={turnOff}>
        {text('TurnOffMeaning')}
      </ConfirmDialog>
      {dialog}
    </SidePanel>
  );
}
