/** @jsxImportSource react */
import { Button, Callout, Checkbox, CloseButton, Dialog, Field, showToast, TextInput } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { number } from '../parts.tsx';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TemplatePage.${key}`), ...values);

/** Keeps a task with its subtasks, or a project, as a template. */
export default function KeepTemplate({ from, name, onClose }: { from: { TaskId: number } | { ProjectId: number }; name: string; onClose: () => void }) {
  const isProject = 'ProjectId' in from;
  const [form, setForm] = useState({ Name: name.slice(0, 100), Note: '', IsShared: false, WithTasks: true, WithPeople: false });
  const [mayShare, setMayShare] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const [request, setRequest] = useState<{ body: string; id: string }>();
  useEffect(() => { ask<ServiceResponse & { MayShare: boolean }>('Tasks/Template/List', {}).then(answer => setMayShare(answer.MayShare), () => {}); }, []);
  const change = (part: Partial<typeof form>) => setForm(now => ({ ...now, ...part }));
  const save = async () => {
    if (!form.Name.trim()) return setProblem(text('NameNeeded'));
    const body = JSON.stringify(form);
    /* The same number for each try of the same content, so a lost answer makes no second template. */
    const id = request?.body === body ? request.id : crypto.randomUUID();
    setRequest({ body, id });
    setBusy(true);
    try {
      const { TasksLeftOut } = await ask<ServiceResponse & { TasksLeftOut?: number }>('Tasks/Template/Take', { RequestId: id, ...from, ...form });
      showToast(TasksLeftOut ? text('KeptWithout', number(TasksLeftOut)) : text('Kept'), TasksLeftOut ? { tone: 'warning' } : {});
      return onClose();
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open title={text('Keep')} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('Save')}</Button></>}>
      <div className="host-fields">
        {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem}</Callout> : null}
        <Field label={say('Db.Tasks.TaskTemplate.Name')} required><TextInput maxLength={100} value={form.Name} onChange={Name => change({ Name })} /></Field>
        <Field label={say('Db.Tasks.TaskTemplate.Note')}><TextInput maxLength={300} value={form.Note} onChange={Note => change({ Note })} /></Field>
        {isProject ? <Checkbox label={text('WithTasks')} hint={text('WithTasksHint')} checked={form.WithTasks} onChange={WithTasks => change({ WithTasks })} /> : null}
        <Checkbox label={text('WithPeople')} checked={form.WithPeople} onChange={WithPeople => change({ WithPeople })} />
        {mayShare ? <Checkbox label={text('Share')} hint={text('ShareHint')} checked={form.IsShared} onChange={IsShared => change({ IsShared })} /> : null}
      </div>
    </Dialog>
  );
}
