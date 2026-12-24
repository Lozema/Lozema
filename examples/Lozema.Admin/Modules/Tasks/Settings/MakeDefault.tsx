/** @jsxImportSource react */
import { Button, Callout, CloseButton, Dialog } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { nameOf } from '../client.ts';
import type { StoredWorkflow } from './flow.ts';
import { text } from './settings.ts';
import { pairsOf, StatusPairs } from './StatusPairs.tsx';

/** Another default workflow, with the new status for the tasks that no project has. */
export default function MakeDefault({ now, next, onSaved, onClose }: { now: StoredWorkflow; next: StoredWorkflow; onSaved: (all: StoredWorkflow[]) => void; onClose: () => void }) {
  const [chosen, setChosen] = useState<Record<number, number>>({});
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      onSaved((await ask<ServiceResponse & { Workflows: StoredWorkflow[] }>('Tasks/Workflow/MakeDefault', { WorkflowId: next.WorkflowId, Replace: pairsOf(now.Statuses, next.Statuses, chosen) })).Workflows);
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open title={text('DefaultOne', nameOf(next))} dirty={Object.keys(chosen).length > 0} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('MakeDefault')}</Button></>}>
      <div className="host-fields">
        {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem}</Callout> : null}
        <p>{text('DefaultText')}</p>
        <StatusPairs old={now.Statuses} next={next.Statuses} chosen={chosen} onChange={setChosen} />
      </div>
    </Dialog>
  );
}
