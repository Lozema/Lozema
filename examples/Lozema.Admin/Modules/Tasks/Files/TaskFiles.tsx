/** @jsxImportSource react */
import { Button, Callout, ConfirmDialog, EmptyState, showToast, Skeleton } from '@lozema/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ask } from '../../Shared/page.tsx';
import type { PartProps } from '../Page/parts.ts';
import { FileCards } from './FileCards.tsx';
import { FileField } from './FileField.tsx';
import { text, type Files, type TaskFile } from './files.ts';

const place = (file: TaskFile) => (file.CommentId ? <span>{text('InComment')}</span> : null);

/** All files of the task and of its comments, the newest first. */
export default function TaskFiles({ task: { Entity: { TaskId, Version } }, reload }: PartProps) {
  const [found, setFound] = useState<Files>();
  const [problem, setProblem] = useState<string>();
  const [withRemoved, setWithRemoved] = useState(false);
  const [asked, setAsked] = useState<TaskFile | null>(null);
  const known = useRef(0);
  const read = useCallback(() => ask<Files>('Tasks/File/List', { TaskId, WithRemoved: withRemoved }).then(answer => { setFound(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message)), [TaskId, withRemoved]);
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new version means that something happened
  useEffect(() => { void read(); }, [read, Version]);
  if (!found) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={read}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton />;
  const remove = async () => {
    await ask('Tasks/File/Remove', { FileId: asked!.FileId });
    setAsked(null);
    showToast(text('WasRemoved'));
    await read();
    reload();
  };
  return (
    <div className="task-part">
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      {found.MayAdd ? <FileField taskId={TaskId} limits={found.Limits} onChange={files => {
        if (files.length > known.current) { void read(); reload(); }
        known.current = files.length;
      }} /> : null}
      {found.Files.length ? <FileCards files={found.Files} onRemove={setAsked} also={place} /> : <EmptyState kind="noData" level={3} title={text('None')} text={found.MayAdd ? text('NoneText') : ''} />}
      <div><Button size="sm" variant="quiet" aria-pressed={withRemoved} onClick={() => setWithRemoved(!withRemoved)}>{text('WithRemoved')}</Button></div>
      <ConfirmDialog open={asked !== null} danger title={text('RemoveAsk', asked?.Name ?? '')} confirmText={text('Remove')} onCancel={() => setAsked(null)} onConfirm={remove}>{text('RemoveMeaning')}</ConfirmDialog>
    </div>
  );
}
