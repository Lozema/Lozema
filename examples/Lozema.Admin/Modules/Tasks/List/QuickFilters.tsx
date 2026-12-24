/** @jsxImportSource react */
import { Combobox, Field, Select } from '@lozema/react';
import { page } from '../client.ts';
import { searchFields, valueIn, withValue, type Filters } from './filters.ts';
import { text } from './listText.ts';

/** The conditions of the search, for the suggestions and for the choices beside it. */
export const fields = searchFields(page.View!);
const projects = page.View!.Projects.map(project => ({ value: String(project.Id), text: project.Name, detail: project.Code }));
const optionsOf = (field: string) => fields.find(one => one.id === field)!.options!.map(({ value, text: name }) => ({ value, text: name }));

/** The filters that people use most. The others are typed into the search. */
export function QuickFilters({ q, project, isArchive = false, hasStatus = true, onChange }: Pick<Filters, 'q' | 'project'> & { isArchive?: boolean; hasStatus?: boolean; onChange: (part: { q?: string; project?: string | null }) => void }) {
  const quick = (field: string, label: string, all: string) => (
    <Field label={label}><Select items={optionsOf(field)} value={valueIn(q, field, fields)} placeholder={all} onChange={value => onChange({ q: withValue(q, field, value, fields) })} /></Field>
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
