/** @jsxImportSource react */
import { Button, Callout, CheckboxGroup, ConfirmDialog, ErrorSummary, Field, showToast, SidePanel } from '@lozema/react';
import { changedValues, SmartForm, useSmartForm, type FormValues } from '@lozema/react/smart-form';
import { stringFormat, type ListResponse, type RetrieveResponse, type SaveResponse } from '@serenity-is/corelib';
import { useEffect, useEffectEvent, useState } from 'react';
import { trimmed, valuesOf } from '../../Shared/forms.ts';
import { ask, Refusal, say } from '../../Shared/page.tsx';
import { usePasswordAgain } from '../../Shared/passwordAgain.tsx';
import { sameSet, type PageData, type Role } from '../people.ts';

const text = (key: string) => say(`Site.People.${key}`);

/** The name of a role and its rights. Without an id it adds a role. The fields come from `RoleRow`; the rights are a list of their own. */
export default function RolePanel({ page, id, onClose, onSaved }: { page: PageData; id: number | null; onClose: () => void; onSaved: () => void }) {
  const description = page.Form!;
  const [saved, setSaved] = useState<{ id: number | null; values: FormValues; rights: readonly string[] } | null>(id === null ? { id, values: valuesOf(description), rights: [] } : null);
  const [rights, setRights] = useState<readonly string[]>([]);
  const form = useSmartForm(description, valuesOf(description), { id: 'role', isNew: (saved ? saved.id : id) === null });
  const [isBusy, setBusy] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const { withPassword, dialog } = usePasswordAgain();
  const begin = useEffectEvent((own: number, values: FormValues, given: string[]) => { setSaved({ id: own, values, rights: given }); setRights(given); form.reset(values); });
  const refuse = useEffectEvent((error: Error) => form.refuse({ '': error.message }));
  useEffect(() => {
    let isHere = true;
    if (id !== null) {
      Promise.all([ask<RetrieveResponse<Role>>('Administration/Role/Retrieve', { EntityId: id }), ask<ListResponse<string>>('Administration/RolePermission/List', { RoleId: id })]).then(([role, given]) => {
        if (isHere) begin(id, valuesOf(description, role.Entity), given.Entities ?? []);
      }, (error: Error) => { if (isHere) refuse(error); });
    }
    return () => { isHere = false; };
  }, [id, description]);
  const refused = (error: unknown) => {
    form.refuse({ [error instanceof Refusal && error.field && error.field in form.values ? error.field : '']: (error as Error).message });
    setBusy(false);
  };
  const isAdministrator = saved?.values['RoleKey'] === page.AdministratorKey;
  const isDirty = saved !== null && (Object.keys(changedValues(saved.values, trimmed(form.values))).length > 0 || !sameSet(rights, saved.rights));

  /* Two services. What the first one saved is remembered, so trying again does not add the role twice. */
  const save = async () => {
    if (!saved || !form.check()) return;
    const now = trimmed(form.values);
    setBusy(true);
    let { id: savedId, values: base } = saved;
    try {
      const changes = changedValues(base, now);
      if (savedId === null) {
        const answer = await withPassword(() => ask<SaveResponse>('Administration/Role/Create', { Entity: now }));
        savedId = Number(answer.EntityId);
      } else if (Object.keys(changes).length) {
        await withPassword(() => ask('Administration/Role/Update', { EntityId: savedId, Entity: changes }));
      }
      base = now;
      if (!sameSet(saved.rights, rights)) await withPassword(() => ask('Administration/RolePermission/Update', { RoleId: savedId, Rights: rights }));
      showToast(text('Saved'));
      onSaved();
      onClose();
    } catch (error) {
      setSaved({ ...saved, id: savedId, values: base });
      if (savedId !== saved.id) onSaved();
      refused(error);
    }
  };
  const remove = async () => {
    setAsking(false);
    try {
      await withPassword(() => ask('Administration/Role/Delete', { EntityId: saved!.id }));
      showToast(text('RoleDeleted'));
      onSaved();
      onClose();
    } catch (error) {
      refused(error);
    }
  };
  return (
    <SidePanel open width="34rem" title={id === null ? text('AddRole') : String(saved?.values['RoleName'] ?? '')} dirty={isDirty} onClose={onClose}
      footer={<><Button variant="main" busy={isBusy} disabled={!isDirty} onClick={save}>{text('Save')}</Button>{saved === null || saved.id === null || isAdministrator ? null : <Button variant="danger" disabled={isBusy} onClick={() => setAsking(true)}>{text('DeleteRole')}</Button>}</>}>
      <div className="host-fields">
        <ErrorSummary errors={form.errors} attempt={form.attempt} />
        <SmartForm {...form.props} names={['RoleName', 'RoleKey']} />
        {isAdministrator ? <Callout title={text('AllRights')} /> : page.Groups.map(group => (
          <Field key={group.Name} label={group.Name} group>
            <CheckboxGroup selectAll items={Object.entries(group.Rights).map(([value, label]) => ({ value, text: label }))} value={rights.filter(key => key in group.Rights)}
              onChange={chosen => setRights([...rights.filter(key => !(key in group.Rights)), ...chosen])} />
          </Field>
        ))}
      </div>
      <ConfirmDialog open={isAsking} danger title={stringFormat(text('DeleteRoleQuestion'), String(saved?.values['RoleName'] ?? ''))} confirmText={text('DeleteRole')} cancelText={text('KeepRole')} onCancel={() => setAsking(false)} onConfirm={remove}>
        {text('DeleteRoleMeaning')}
      </ConfirmDialog>
      {dialog}
    </SidePanel>
  );
}
