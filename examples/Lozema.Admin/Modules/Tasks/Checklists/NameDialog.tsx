/** @jsxImportSource react */
import { Button, CloseButton, Dialog, Field, TextInput } from '@lozema/react';
import { useState } from 'react';
import { say } from '../../Shared/page.tsx';
import { text as shared } from '../parts.tsx';
import { LONGEST_NAME, type Checklist } from './client.ts';

const text = (key: string) => say(`Site.TaskChecklists.${key}`);

/** The name of a new list, or another one for a list that is there. */
export default function NameDialog({ list, onSave, onClose }: { list: Checklist | null; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(list?.Name ?? '');
  const [problem, setProblem] = useState<string>();
  const save = () => (name.trim() ? onSave(name.trim()) : setProblem(text('NameNeeded')));
  return (
    <Dialog open size="sm" title={text(list ? 'Rename' : 'NewList')} dirty={name !== (list?.Name ?? '')} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{list ? shared('Save') : text('AddList')}</Button></>}>
      <Field label={text('ListName')} required error={problem}><TextInput dir="auto" maxLength={LONGEST_NAME} value={name} onChange={value => { setName(value); setProblem(undefined); }} /></Field>
    </Dialog>
  );
}
