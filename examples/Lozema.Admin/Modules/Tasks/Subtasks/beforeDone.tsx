/** @jsxImportSource react */
import { ConfirmDialog } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { createRoot } from 'react-dom/client';
import { ask, inPage, say } from '../../Shared/page.tsx';
import { page } from '../client.ts';
import { number } from '../parts.tsx';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.SubtaskRule.${key}`), ...values);
interface Check { TaskId: number; OpenSubtasks: number; WhenOpen: string }

/** Whether these tasks may go to this status. Where the rule says so, the person is asked before a task is completed whose subtasks are open. */
export default async function agreed(ids: readonly number[], statusId: number | null | undefined): Promise<boolean> {
  if (!page.Workflows.some(workflow => workflow.Statuses.some(status => status.StatusId === statusId && status.Category === 'done'))) return true;
  /* The server holds the strict rule itself. When it does not answer here, it says so at the change. */
  const found = await ask<ServiceResponse & { Tasks: Check[] }>('Tasks/Subtask/BeforeDone', { TaskIds: ids }).then(answer => answer.Tasks, () => []);
  const open = found.filter(one => one.WhenOpen === 'warn' && one.OpenSubtasks > 0);
  if (!open.length) return true;
  const place = document.createElement('div');
  document.body.append(place);
  const root = createRoot(place);
  return new Promise<boolean>(resolve => {
    const answer = (isYes: boolean) => () => { root.unmount(); place.remove(); resolve(isYes); };
    const count = open.reduce((sum, one) => sum + one.OpenSubtasks, 0);
    root.render(inPage(<ConfirmDialog open title={text(ids.length === 1 ? 'AskOne' : 'AskMany')} confirmText={text('Complete')} onConfirm={answer(true)} onCancel={answer(false)}>{ids.length === 1 ? text('OpenOne', number(count)) : text('OpenMany', number(open.length), number(count))}</ConfirmDialog>));
  });
}
