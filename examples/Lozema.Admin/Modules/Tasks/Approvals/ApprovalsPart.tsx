/** @jsxImportSource react */
import { ApprovalList } from '../../Approvals/ApprovalList.tsx';
import { page } from '../client.ts';
import type { PartProps } from '../Page/parts.ts';

/** The approvals of the task. */
export default function ApprovalsPart({ task: { Entity: task }, reload }: PartProps) {
  return <ApprovalList subject="task" subjectId={task.TaskId} title={task.Title} me={page.Me} turn={task.Version} onChanged={reload} />;
}
