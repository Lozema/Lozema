/** @jsxImportSource react */
import { Button, Callout, CloseButton, Dialog, Field, Select } from '@lozema/react';
import { useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { nameOf, page } from '../client.ts';
import { field, text } from './marks.tsx';
import type { Project } from './projects.ts';

/** Another workflow for a project, with the new status for each old one. */
export default function OtherWorkflow({ project, onSaved, onClose }: { project: Project; onSaved: () => void; onClose: () => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [replace, setReplace] = useState<Record<number, number>>({});
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const old = page.Workflows.find(one => one.WorkflowId === project.WorkflowId);
  const next = page.Workflows.find(one => String(one.WorkflowId) === chosen);
  const others = page.Workflows.filter(one => one !== old);
  /* As the server chooses without a word: the first of the same meaning. */
  const placeOf = (id: number, meaning: string) => replace[id] ?? (next!.Statuses.find(one => one.Category === meaning) ?? next!.Statuses.find(one => one.IsDefault) ?? next!.Statuses[0]!).StatusId;
  const save = async () => {
    if (!next || !old) return setProblem(text('ChooseWorkflow'));
    setBusy(true);
    try {
      await ask('Tasks/Project/SetWorkflow', { ProjectId: project.ProjectId, Version: project.Version, WorkflowId: next.WorkflowId, Replace: Object.fromEntries(old.Statuses.map(one => [one.StatusId, placeOf(one.StatusId, one.Category)])) });
      return onSaved();
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open title={text('OtherWorkflow')} dirty={chosen !== null} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy} disabled={!others.length}>{text('Save')}</Button></>}>
      <div className="host-fields">
        {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem}</Callout> : null}
        <p>{text('WorkflowNow')}: <bdi>{old ? nameOf(old) : project.WorkflowArabicName}</bdi></p>
        {others.length ? <Field label={field('WorkflowId')} required><Select value={chosen} placeholder={text('Choose')} items={others.map(one => ({ value: String(one.WorkflowId), text: nameOf(one) }))} onChange={value => { setChosen(value); setReplace({}); setProblem(undefined); }} /></Field> : <p>{text('OneWorkflow')}</p>}
        {next && old ? <>
          <p>{text('ReplaceText')}</p>
          {old.Statuses.map(one => <Field key={one.StatusId} layout="start" label={nameOf(one)}><Select required value={String(placeOf(one.StatusId, one.Category))} items={next.Statuses.map(status => ({ value: String(status.StatusId), text: nameOf(status) }))} onChange={value => setReplace(now => ({ ...now, [one.StatusId]: Number(value) }))} /></Field>)}
        </> : null}
      </div>
    </Dialog>
  );
}
