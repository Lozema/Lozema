/** @jsxImportSource react */
import { EmptyState } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import { FileCards } from '../Files/FileCards.tsx';
import type { TaskFile } from '../Files/files.ts';
import { number } from '../parts.tsx';
import { PartProblem } from '../partProblem.tsx';
import { text } from './marks.tsx';

/** TaskFiles.MostOfProject of the server. */
const MOST = 200;
const place = (file: TaskFile) => <a href={`?tab=files&task=${file.TaskId}`}><bdi>{file.TaskTitle}</bdi></a>;

/** The files of all tasks of the project that the reader sees, each with the way to its task. They are added and removed there. */
export default function ProjectFiles({ projectId, turn }: { projectId: number; turn: number }) {
  const [files, setFiles] = useState<TaskFile[]>();
  const [problem, setProblem] = useState<string>();
  const load = useCallback(() => {
    ask<ServiceResponse & { Files: TaskFile[] }>('Tasks/File/OfProject', { ProjectId: projectId }).then(answer => { setFiles(answer.Files); setProblem(undefined); }, (error: Error) => setProblem(error.message));
  }, [projectId]);
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  useEffect(load, [load, turn]);
  if (!files || problem) return <PartProblem problem={problem} onAgain={load} />;
  if (!files.length) return <EmptyState kind="noData" level={3} title={text('NoFiles')} text={text('NoFilesText')} />;
  return <>{files.length === MOST ? <p className="lz-muted">{text('NewestFiles', number(MOST))}</p> : null}<FileCards files={files} also={place} /></>;
}
