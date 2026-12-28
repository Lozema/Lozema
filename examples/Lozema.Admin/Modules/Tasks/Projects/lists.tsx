/** @jsxImportSource react */
import { Button, Checkbox, Combobox, DatePicker, Field, IconButton, Select, TextInput, type ComboItem } from '@lozema/react';
import { useState } from 'react';
import { todayHere } from '../client.ts';
import { stepped } from './form.ts';
import { text } from './marks.tsx';
import { words, type ProjectPart, type ProjectRole } from './projects.ts';

interface Placed { id: number; role: ProjectRole }

/** People or teams of a project, each with what they may do in it. */
export function RoleList({ title, add, items, value, onChange }: { title: string; add: string; items: readonly ComboItem[]; value: readonly Placed[]; onChange: (value: Placed[]) => void }) {
  const names = new Map(items.map(item => [item.value, item.text]));
  const free = items.filter(item => !value.some(one => String(one.id) === item.value));
  return (
    <section aria-label={title} className="project-people">
      <h3 className="task-label">{title}</h3>
      {value.length ? <ul className="task-brief">{value.map(one => {
        const name = names.get(String(one.id)) ?? `#${one.id}`;
        return (
          <li key={one.id}>
            <bdi>{name}</bdi>
            <span className="host-line">
              <Select<ProjectRole> required aria-label={text('RoleOf', name)} value={one.role} items={(Object.keys(words.Roles) as ProjectRole[]).map(role => ({ value: role, text: words.Roles[role] }))} onChange={role => role && onChange(value.map(other => (other.id === one.id ? { ...other, role } : other)))} />
              <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', name)} onClick={() => onChange(value.filter(other => other.id !== one.id))} />
            </span>
          </li>
        );
      })}</ul> : null}
      <Field label={add}><Combobox items={free} value={null} onChange={id => { if (id) onChange([...value, { id: Number(id), role: 'member' }]); }} /></Field>
    </section>
  );
}

/** The sections or milestones of a project in their order. */
export function PartList({ title, add, value, hasDays = false, onChange }: { title: string; add: string; value: readonly ProjectPart[]; hasDays?: boolean; onChange: (value: ProjectPart[]) => void }) {
  const [name, setName] = useState('');
  const change = (at: number, part: Partial<ProjectPart>) => onChange(value.map((one, i) => (i === at ? { ...one, ...part } : one)));
  const put = () => {
    if (!name.trim()) return;
    onChange([...value, { Name: name.trim(), ...(hasDays ? { DueDate: null, CompletedDate: null } : {}) }]);
    setName('');
  };
  return (
    <section aria-label={title} className="project-people">
      <h3 className="task-label">{title}</h3>
      {value.length ? <ol className="task-brief project-parts">{value.map((one, at) => {
        const called = one.Name || text('Unnamed');
        return (
          // oxlint-disable-next-line react/no-array-index-key -- a new part has nothing else that names it
          <li key={one.Id ?? `new-${at}`}>
            <span className="project-part">
              <TextInput aria-label={text('PartName', number(at))} maxLength={100} value={one.Name} onChange={Name => change(at, { Name })} />
              {hasDays ? <><DatePicker aria-label={text('DueOf', called)} value={one.DueDate ?? null} onChange={DueDate => change(at, { DueDate })} /><Checkbox label={text('IsDone')} checked={Boolean(one.CompletedDate)} onChange={isOn => change(at, { CompletedDate: isOn ? todayHere() : null })} /></> : null}
            </span>
            <span className="host-line">
              <IconButton size="sm" variant="quiet" icon="up" label={text('UpOne', called)} disabled={at === 0} onClick={() => onChange(stepped(value, at, -1))} />
              <IconButton size="sm" variant="quiet" icon="down" label={text('DownOne', called)} disabled={at === value.length - 1} onClick={() => onChange(stepped(value, at, 1))} />
              <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', called)} onClick={() => onChange(value.filter((_, i) => i !== at))} />
            </span>
          </li>
        );
      })}</ol> : null}
      <Field label={add} hint={hasDays ? undefined : text('SectionHint')}><TextInput maxLength={100} value={name} onChange={setName} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); put(); } }} end={<Button size="sm" onClick={put}>{text('AddPart')}</Button>} /></Field>
    </section>
  );
}
const number = (at: number) => String(at + 1);
