/** @jsxImportSource react */
import { RecordPicker, type PickerColumn } from '@lozema/react/record-picker';
import { say } from '../Shared/page.tsx';
import { listTasks, type Task } from './client.ts';
import { DueText, StatusBadge, TaskNumber, text } from './parts.tsx';

const columns: PickerColumn<Task>[] = [
  { id: 'number', title: text('Number'), show: task => <TaskNumber id={task.TaskId} /> },
  { id: 'title', title: say('Db.Tasks.Task.Title'), show: task => <bdi>{task.Title}</bdi> },
  { id: 'project', title: say('Db.Tasks.Task.ProjectId'), show: task => <bdi>{task.ProjectName}</bdi> },
  { id: 'status', title: say('Db.Tasks.Task.StatusId'), show: task => <StatusBadge task={task} /> },
  { id: 'due', title: say('Db.Tasks.Task.DueDate'), show: task => <DueText task={task} /> },
];

/** Chooses tasks that the person sees. Loaded when it is opened. */
export default function TaskPicker({ title, multiple, projectId, blocked, onChoose, onClose }: { title: string; multiple?: boolean; projectId?: number; blocked: (task: Task) => string | undefined; onChoose: (tasks: Task[]) => void; onClose: () => void }) {
  return (
    <RecordPicker<Task> open title={title} columns={columns} multiple={multiple} blocked={blocked} keyOf={task => String(task.TaskId)} nameOf={task => task.Title} placeholder={text('FindTask')}
      onLoad={async ({ search, skip, take }) => {
        const { Entities: records = [], TotalCount: total = 0 } = await listTasks({ ContainsText: search, Skip: skip, Take: take, Sort: ['TaskId DESC'], ...(projectId ? { EqualityFilter: { ProjectId: projectId } } : {}) });
        return { records, total };
      }}
      onChoose={onChoose} onClose={onClose} />
  );
}
