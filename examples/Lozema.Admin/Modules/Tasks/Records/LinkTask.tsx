/** @jsxImportSource react */
import { Button, CloseButton, Combobox, Dialog, Field, showToast } from '@lozema/react';
import { useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { listTasks, statusName } from '../client.ts';

const text = (key: string) => say(`Site.RecordTasks.${key}`);

/** Chooses a task that exists already. Only open ones are offered, and the server refuses one that the person may not change. */
export default function LinkTask({ RecordType, RecordId, onClose, onLinked }: { RecordType: string; RecordId: string; onClose: () => void; onLinked: () => void }) {
  const [task, setTask] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const link = async () => {
    if (!task) return setProblem(text('TaskNeeded'));
    setBusy(true);
    try {
      await ask('Tasks/Task/Link', { TaskId: Number(task), RecordType, RecordId });
      onClose();
      showToast(text('Linked'));
      onLinked();
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  const load = async (query: string) => ((await listTasks({ Filter: { Open: true }, ContainsText: query, Sort: ['LastChanged DESC'], Take: 20 })).Entities ?? []).filter(one => one.MayEdit).map(one => ({ value: String(one.TaskId), text: one.Title, detail: `T-${one.TaskId} · ${statusName(one)}` }));
  return (
    <Dialog open size="sm" title={text('Link')} onClose={onClose} onSubmit={link} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy}>{text('DoLink')}</Button></>}>
      <Field label={text('Task')} hint={text('Search')} required error={problem}><Combobox load={load} value={task} onChange={value => { setTask(value); setProblem(undefined); }} /></Field>
    </Dialog>
  );
}
