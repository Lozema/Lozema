/** @jsxImportSource react */
import { Combobox, Field, Select } from '@lozema/react';
import type { GridField } from '@lozema/react/grid-tools';
import { page } from '../client.ts';
import type { Filters } from './filters.ts';
import { text } from './listText.ts';
import { valueIn, withValue } from './oneCondition.ts';

const projects = page.View!.Projects.map(project => ({ value: String(project.Id), text: project.Name, detail: project.Code }));

/** The filters that people use most. The others are typed into the search. */
export default function QuickFilters({ fields, q, project, isArchive = false, hasStatus = true, onChange }: Pick<Filters, 'q' | 'project'> & { fields: readonly GridField[]; isArchive?: boolean; hasStatus?: boolean; onChange: (part: { q?: string; project?: string | null }) => void }) {
  const quick = (field: string, label: string, all: string) => (
    <Field label={label}><Select items={fields.find(one => one.id === field)!.options!.map(({ value, text: name }) => ({ value, text: name }))} value={valueIn(q, field, fields)} placeholder={all} onChange={value => onChange({ q: withValue(q, field, value, fields) })} /></Field>
  );
  return (
    <>
      <Field label={text('Project')}><Combobox items={projects} value={project} placeholder={text('AllProjects')} onChange={value => onChange({ project: value })} /></Field>
      {hasStatus ? quick('status', text('Status'), text('AllStatuses')) : null}
      {quick('assignee', text('Assignee'), text('Everyone'))}
      {isArchive ? null : quick('due', text('Due'), text('AnyDay'))}
    </>
  );
}
