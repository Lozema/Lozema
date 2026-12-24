/** @jsxImportSource react */
import { Button, Checkbox, CloseButton, Dialog, Field, NumberInput } from '@lozema/react';
import { useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import type { TaskGroup } from '../List/lines.ts';
import { text as shared } from '../parts.tsx';
import type { Limit } from './boardState.ts';
import { text } from './boardText.ts';

/** The most cards of a column. An empty field takes the limit away. */
export default function LimitDialog({ project, column, limit, onClose }: { project: number; column: TaskGroup; limit: Limit | undefined; onClose: (isChanged: boolean) => void }) {
  const [most, setMost] = useState<number | null>(limit?.Most ?? null);
  const [isWrong, setWrong] = useState(false);
  const [refuses, setRefuses] = useState(limit?.Refuses ?? false);
  const [problem, setProblem] = useState<string>();
  const save = async () => {
    if (isWrong) return;
    try {
      await ask('Tasks/Board/SetLimit', { ProjectId: project, StatusId: Number(column.Key), ...(most === null ? {} : { Most: most }), Refuses: refuses });
      onClose(true);
    } catch (error) {
      setProblem((error as Error).message);
    }
  };
  return (
    <Dialog open size="sm" title={text('LimitTitle', column.Name)} dirty={most !== (limit?.Most ?? null) || refuses !== (limit?.Refuses ?? false)} onClose={() => onClose(false)} onSubmit={save}
      footer={<><CloseButton /><Button variant="main" type="submit">{shared('Save')}</Button></>}>
      <Field label={text('LimitMost')} hint={text('LimitHint')} error={problem}><NumberInput value={most} min={1} max={1000} steps onChange={(value, wrong) => { setMost(value); setWrong(wrong !== null); setProblem(undefined); }} /></Field>
      <Checkbox label={text('LimitRefuses')} hint={text('LimitRefusesHint')} checked={refuses} onChange={setRefuses} />
    </Dialog>
  );
}
