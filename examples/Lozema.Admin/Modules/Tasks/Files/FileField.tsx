/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { Callout, Field, FileUpload, Skeleton } from '@lozema/react';
import { useEffect, useState } from 'react';
import { ask, reader } from '../../Shared/page.tsx';
import { MB, send, text, type FileLimits, type Files, type TaskFile } from './files.ts';

interface FileFieldProps {
  taskId: number;
  isDraft?: boolean | undefined;
  /** Known already, or asked for here. */
  limits?: FileLimits | undefined;
  /** The files that have arrived, and whether others are still on their way. */
  onChange: (files: TaskFile[], isSending: boolean) => void;
}

/** Sends files to a task by choosing or dropping them. */
export function FileField({ taskId, isDraft = false, limits: known, onChange }: FileFieldProps) {
  const [limits, setLimits] = useState(known);
  const [problem, setProblem] = useState<string>();
  useEffect(() => {
    if (!limits) ask<Files>('Tasks/File/List', { TaskId: taskId }).then(answer => setLimits(answer.Limits), (error: Error) => setProblem(error.message));
  }, [limits, taskId]);
  if (problem) return <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout>;
  if (!limits) return <Skeleton />;
  return (
    <Field label={text('Add')} hint={text('AddHint', formatNumber(limits.LargestMegabytes, reader), limits.Endings.join(' '))}>
      <FileUpload<TaskFile> multiple accept={limits.Endings.join(',')} maxSize={limits.LargestMegabytes * MB} upload={send(taskId, isDraft)} onChange={files => onChange(files.flatMap(file => file.result ?? []), files.some(file => file.state === 'uploading'))} />
    </Field>
  );
}
