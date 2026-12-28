/** @jsxImportSource react */
import { Button, ErrorSummary, showToast, SidePanel } from '@lozema/react';
import { SmartForm, useSmartForm, type SmartFormProps } from '@lozema/react/smart-form';
import { useState } from 'react';
import { ask, Refusal } from './page.tsx';

interface Props extends Pick<SmartFormProps, 'description' | 'controls' | 'values'> {
  title: string;
  /** The service that saves, such as `Sales/Category`. */
  service: string;
  /** The record that `values` are from. Without one, a new one is made. */
  one: { id: number; version: number } | null;
  /** The words on the button, and those after saving. */
  words: { save: string; saved: string };
  onSaved: () => void;
  onClose: () => void;
}

/** One record beside its list. The fields, their names, limits and rights come from the row in C#, and the server checks every save against the same row. */
export function FormPanel({ title, service, one, words, onSaved, onClose, description, values, controls }: Props) {
  const form = useSmartForm(description, values, { isNew: !one });
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    if (!form.check()) return;
    setBusy(true);
    try {
      await (one ? ask(`${service}/Update`, { EntityId: one.id, Entity: { ...form.values, Version: one.version } }) : ask(`${service}/Create`, { Entity: form.values }));
      showToast(words.saved);
      onSaved();
      onClose();
    } catch (error) {
      form.refuse({ [error instanceof Refusal && error.field && error.field in form.values ? error.field : '']: (error as Error).message });
      setBusy(false);
    }
  };
  return (
    <SidePanel open title={title} dirty={form.dirty} onClose={onClose} footer={<Button variant="main" busy={isBusy} disabled={!form.dirty} onClick={save}>{words.save}</Button>}>
      <div className="host-fields">
        <ErrorSummary errors={form.errors} attempt={form.attempt} />
        <SmartForm {...form.props} controls={controls} />
      </div>
    </SidePanel>
  );
}
