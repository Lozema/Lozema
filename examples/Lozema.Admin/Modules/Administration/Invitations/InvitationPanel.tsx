/** @jsxImportSource react */
import { Button, Callout, ConfirmDialog, CopyButton, ErrorSummary, Field, showToast, SidePanel, TextInput } from '@lozema/react';
import { SmartForm, useSmartForm } from '@lozema/react/smart-form';
import { stringFormat, type ListResponse } from '@serenity-is/corelib';
import { useEffect, useEffectEvent, useState } from 'react';
import { choicesOf, trimmed, valuesOf } from '../../Shared/forms.ts';
import { ask, momentText, reader, Refusal, say } from '../../Shared/page.tsx';
import { usePasswordAgain } from '../../Shared/passwordAgain.tsx';
import { isOpen, type Invitation, type InvitationLink, type PageData } from '../invitations.ts';
import type { Role } from '../people.ts';
import { RoleChoice } from '../Users/RoleChoice.tsx';

const text = (key: string) => say(`Site.Invitations.${key}`);
const name = (field: string) => say(`Db.Administration.Invitation.${field}`);

/** The link is shown once, because the server keeps only its hash. */
function LinkReady({ link, email }: { link: InvitationLink; email: string }) {
  return (
    <>
      <Callout tone={link.MailIsOn ? 'success' : 'warning'} title={text('LinkReady')} announce>{stringFormat(text(link.MailIsOn ? 'LetterIsLeaving' : 'LetterCannotLeave'), email)}</Callout>
      <Field label={text('Link')} hint={text('LinkOnce')}><TextInput dir="ltr" readOnly value={link.Link} onChange={() => undefined} end={<CopyButton value={link.Link} label={text('Copy')} />} /></Field>
    </>
  );
}

/** Writes a new invitation, or shows one with what can still be done. The fields come from `InvitationForm` in C#, apart from the roles. */
export default function InvitationPanel({ page, invitation, onClose, onSaved }: { page: PageData; invitation: Invitation | null; onClose: () => void; onSaved: () => void }) {
  const form = useSmartForm(page.Form, { ...valuesOf(page.Form), Language: reader.language }, { id: 'invitation', isNew: true });
  const [chosen, setChosen] = useState<number[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isBusy, setBusy] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const [link, setLink] = useState<InvitationLink | null>(null);
  const { withPassword, dialog } = usePasswordAgain();
  const isNew = invitation === null;
  const refuse = useEffectEvent((error: Error) => form.refuse({ '': error.message }));
  useEffect(() => {
    let isHere = true;
    if (isNew) ask<ListResponse<Role>>('Administration/Role/List', { Sort: ['RoleName'] }).then(found => { if (isHere) setRoles(found.Entities ?? []); }, (error: Error) => { if (isHere) refuse(error); });
    return () => { isHere = false; };
  }, [isNew]);

  const run = async (step: () => Promise<void>) => {
    setBusy(true);
    try {
      await step();
      form.refuse({});
      onSaved();
    } catch (error) {
      form.refuse({ [error instanceof Refusal && error.field && error.field in form.values ? error.field : '']: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const create = () => {
    if (!form.check()) return;
    return run(async () => setLink(await withPassword(() => ask<InvitationLink>('Administration/Invitation/Create', { ...trimmed(form.values), Roles: chosen }))));
  };
  const resend = () => run(async () => setLink(await withPassword(() => ask<InvitationLink>('Administration/Invitation/Resend', { InvitationId: invitation!.InvitationId }))));
  const withdraw = () => {
    setAsking(false);
    return run(async () => {
      await withPassword(() => ask('Administration/Invitation/Withdraw', { InvitationId: invitation!.InvitationId }));
      showToast(text('IsWithdrawn'));
      onClose();
    });
  };

  const isDirty = isNew && !link && (form.dirty || chosen.length > 0);
  const footer = link ? <Button variant="main" onClick={onClose}>{text('Done')}</Button>
    : isNew ? <Button variant="main" busy={isBusy} onClick={create}>{text('Send')}</Button>
    : isOpen(invitation) ? <><Button variant="main" busy={isBusy} onClick={resend}>{text('Resend')}</Button><Button variant="danger" disabled={isBusy} onClick={() => setAsking(true)}>{text('Withdraw')}</Button></> : undefined;
  return (
    <SidePanel open width="34rem" title={isNew ? text('Invite') : invitation.DisplayName} dirty={isDirty} onClose={onClose} footer={footer}>
      <div className="host-fields">
        <ErrorSummary errors={form.errors} attempt={form.attempt} />
        {link ? <LinkReady link={link} email={invitation?.Email ?? String(trimmed(form.values)['Email'])} /> : isNew ? (
          <>
            <p>{text('InviteHelp')}</p>
            <SmartForm {...form.props} names={page.Form.fields.map(field => field.name)} />
            <RoleChoice roles={roles} value={chosen} onChange={setChosen} />
          </>
        ) : (
          <>
            <dl className="host-facts">
              <div><dt>{name('Email')}</dt><dd><bdi dir="ltr">{invitation.Email}</bdi></dd></div>
              <div><dt>{name('State')}</dt><dd>{choicesOf(page.List, 'State')[invitation.State]?.text}</dd></div>
              <div><dt>{name('RoleNames')}</dt><dd>{invitation.RoleNames ? <bdi>{invitation.RoleNames.replaceAll('\n', reader.language === 'ar' ? '، ' : ', ')}</bdi> : '—'}</dd></div>
              <div><dt>{name('ExpiresDate')}</dt><dd><span className="lz-num lz-ltr">{momentText(invitation.ExpiresDate)}</span></dd></div>
              <div><dt>{name('LetterState')}</dt><dd>{choicesOf(page.List, 'LetterState')[invitation.LetterState ?? '']?.text ?? '—'}</dd></div>
              <div><dt>{name('InvitedBy')}</dt><dd><bdi>{invitation.InvitedBy}</bdi></dd></div>
            </dl>
            {isOpen(invitation) ? <p>{text('ResendHelp')}</p> : null}
          </>
        )}
      </div>
      <ConfirmDialog open={isAsking} danger title={stringFormat(text('WithdrawQuestion'), invitation?.DisplayName ?? '')} confirmText={text('Withdraw')} cancelText={text('Keep')} onCancel={() => setAsking(false)} onConfirm={withdraw}>
        {text('WithdrawMeaning')}
      </ConfirmDialog>
      {dialog}
    </SidePanel>
  );
}
