/** @jsxImportSource react */
import { Button, Callout, CloseButton, Combobox, DatePicker, Dialog, Field, TextInput, type ComboItem } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import type { Choices } from '../Page/task.ts';
import { text, type Template } from './templates.ts';

/** A task with everything under it from a template. */
export default function UseTemplate({ template, onClose }: { template: Template; onClose: () => void }) {
  const [form, setForm] = useState({ title: '', start: null as string | null, project: null as string | null });
  const [projects, setProjects] = useState<ComboItem[]>([]);
  const [unread, setUnread] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const [request, setRequest] = useState<{ body: string; id: string }>();
  useEffect(() => { ask<Choices>('Tasks/Choices/List', {}).then(({ Projects }) => setProjects(Projects.map(one => ({ value: String(one.Id), text: one.Name, detail: one.Code }))), () => {}); }, []);
  const change = (part: Partial<typeof form>) => setForm(now => ({ ...now, ...part }));
  const save = async () => {
    if (unread) return setProblem(text('BadDate'));
    setBusy(true);
    const body = JSON.stringify(form);
    const id = request?.body === body ? request.id : crypto.randomUUID();
    setRequest({ body, id });
    try {
      const { Id } = await ask<ServiceResponse & { Id: number }>('Tasks/Template/Use', { RequestId: id, TemplateId: template.TemplateId, ...(form.start ? { StartDate: form.start } : {}), Task: { ...(form.title.trim() ? { Title: form.title } : {}), ...(form.project ? { ProjectId: Number(form.project) } : {}) } });
      return window.location.assign(resolveUrl(`~/tasks/${Id}`));
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open title={text('UseOne', template.Name)} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('Make')}</Button></>}>
      <div className="host-fields">
        {problem ? <Callout tone="danger" title={text('NotMade')} announce>{problem}</Callout> : null}
        <Field label={say('Db.Tasks.Task.Title')} hint={text('TitleHint')}><TextInput maxLength={300} value={form.title} onChange={title => change({ title })} /></Field>
        <Field label={text('Start')} hint={text('StartHint')}><DatePicker value={form.start} onChange={(start, wrong) => { change({ start }); setUnread(wrong !== null); }} /></Field>
        {projects.length ? <Field label={say('Db.Tasks.Task.ProjectId')}><Combobox clearable items={projects} value={form.project} onChange={project => change({ project })} /></Field> : null}
      </div>
    </Dialog>
  );
}
