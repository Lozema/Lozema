/** @jsxImportSource react */
import { Button, Callout, CloseButton, ConfirmDialog, Dialog, EmptyState, showToast, Skeleton } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ask, momentText } from '../../Shared/page.tsx';
import { page } from '../client.ts';
import { number } from '../parts.tsx';
import type { PartProps } from '../Page/parts.ts';
import { joined, text, type Comment, type Comments, type NamedTask, type OneComment } from './comment.ts';
import { CommentBox, CommentText, type CommentTools } from './CommentBox.tsx';

const Composer = lazy(() => import('./Composer.tsx'));

interface Shown extends Omit<Comments, 'Pinned'> { named: ReadonlyMap<number, NamedTask> }
const withTasks = (named: ReadonlyMap<number, NamedTask>, more: readonly NamedTask[]) => new Map([...named, ...more.map(task => [task.TaskId, task] as const)]);

/** Earlier texts of a comment. */
function Versions({ comment, tasks, onClose }: { comment: Comment; tasks: ReadonlyMap<number, NamedTask>; onClose: () => void }) {
  const [found, setFound] = useState<{ Version: number; Html: string; WrittenDate: string }[]>();
  const [problem, setProblem] = useState<string>();
  useEffect(() => { ask<ServiceResponse & { Versions: NonNullable<typeof found> }>('Tasks/Comment/Versions', { CommentId: comment.CommentId }).then(answer => setFound(answer.Versions), (error: Error) => setProblem(error.message)); }, [comment.CommentId]);
  return (
    <Dialog open title={text('Versions')} onClose={onClose} footer={<CloseButton />}>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : found ? <ol className="host-history">{found.map(one => <li key={one.Version}><p className="lz-soft lz-num lz-ltr">{momentText(one.WrittenDate)}</p><CommentText html={one.Html} tasks={tasks} /></li>)}</ol> : <Skeleton />}
    </Dialog>
  );
}

/** What people wrote about the task, the oldest first, with the answers under each comment. */
export default function TaskComments({ task: { Entity: { TaskId } }, reload }: PartProps) {
  const [found, setFound] = useState<Shown>();
  const [problem, setProblem] = useState<string>();
  const [answered, setAnswered] = useState<Comment | null>(null);
  const [edited, setEdited] = useState<Comment | null>(null);
  const [removed, setRemoved] = useState<Comment | null>(null);
  const [looked, setLooked] = useState<Comment | null>(null);
  const [turn, setTurn] = useState(0);
  /* What was new when the task was opened stays marked while the person reads. */
  const [readTo, setReadTo] = useState<number>();

  useEffect(() => {
    let isHere = true;
    ask<Comments>('Tasks/Comment/List', { TaskId }).then(({ Pinned, ...answer }) => {
      if (!isHere) return;
      setFound({ ...answer, Comments: joined(answer.Comments, Pinned), named: withTasks(new Map(), answer.Tasks) });
      setProblem(undefined);
      setReadTo(now => now ?? answer.Counts.ReadTo ?? 0);
      const last = answer.Comments.at(-1);
      if (last && last.CommentId > (answer.Counts.ReadTo ?? 0)) void ask('Tasks/Comment/MarkRead', { CommentId: last.CommentId }).catch(() => { /* They stay new. */ });
    }, (error: Error) => { if (isHere) setProblem(error.message); });
    return () => { isHere = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- another turn reads the list again
  }, [TaskId, turn]);

  /* Pinned comments from further back are above the list only, until the reader gets to them. */
  const oldest = useMemo(() => found?.Comments.filter(comment => !comment.ParentId && !comment.PinnedDate)[0]?.CommentId, [found]);
  if (!found) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton />;

  const put = ({ Comment: comment, Tasks }: OneComment) => setFound(now => now && { ...now, Comments: joined(now.Comments, [comment]), named: withTasks(now.named, Tasks) });
  const failed = (error: unknown) => { showToast((error as Error).message, { tone: 'danger' }); };
  const older = async () => {
    try {
      const { Comments: more, HasOlder, Tasks } = await ask<Comments>('Tasks/Comment/List', { TaskId, Before: oldest });
      setFound(now => now && { ...now, Comments: joined(more, now.Comments), HasOlder, named: withTasks(now.named, Tasks) });
    } catch (error) {
      failed(error);
    }
  };
  const tools: CommentTools = {
    reactions: found.ReactionNames, tasks: found.named, mayWrite: found.MayWrite, mayPin: found.MayPin,
    onAnswer: comment => { setEdited(null); setAnswered(comment); },
    onEdit: comment => { setAnswered(null); setEdited(comment); },
    onRemove: setRemoved,
    onVersions: setLooked,
    onPin: async (comment, Pin) => { try { await ask('Tasks/Comment/Pin', { CommentId: comment.CommentId, Pin }); showToast(text(Pin ? 'WasPinned' : 'WasUnpinned')); setTurn(turn + 1); } catch (error) { failed(error); } },
    onReact: async (comment, Reaction, On) => { try { put(await ask<OneComment>('Tasks/Comment/React', { CommentId: comment.CommentId, Reaction, On })); } catch (error) { failed(error); } },
  };
  const all = found.Comments;
  const pinned = all.filter(comment => comment.PinnedDate);
  const isNew = (comment: Comment) => comment.UserId !== page.Me && comment.CommentId > (readTo ?? 0);
  const box = (comment: Comment, answers?: readonly Comment[]) => (
    <CommentBox key={comment.CommentId} comment={comment} tools={tools} isNew={isNew(comment)}
      editor={edited?.CommentId === comment.CommentId ? <Suspense fallback={<Skeleton />}><Composer key={comment.Version} taskId={TaskId} changes={comment} mayWriteInternal={found.MayWriteInternal} onDone={answer => { put(answer); setEdited(null); }} onCancel={() => setEdited(null)} /></Suspense> : undefined}>
      {answers?.length ? <div className="task-answers">{answers.map(answer => box(answer))}</div> : null}
      {answered && (answered.ParentId ?? answered.CommentId) === comment.CommentId ? <div className="task-answers"><Suspense fallback={<Skeleton />}><Composer key={answered.CommentId} taskId={TaskId} answers={answered} mayWriteInternal={found.MayWriteInternal} onDone={answer => { put(answer); setAnswered(null); reload(); }} onCancel={() => setAnswered(null)} /></Suspense></div> : null}
    </CommentBox>
  );
  return (
    <div className="task-part">
      {pinned.length ? <section className="task-pinned" aria-label={text('PinnedOnes')}>{pinned.map(comment => <CommentBox key={comment.CommentId} comment={comment} tools={tools} isBrief />)}</section> : null}
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      {found.HasOlder ? <div><Button size="sm" onClick={older}>{text('Older')}</Button></div> : null}
      {found.Counts.New && readTo !== undefined ? <output className="lz-soft">{text('NewOnes', number(found.Counts.New))}</output> : null}
      {all.length ? <div className="task-comments">{all.filter(comment => !comment.ParentId).map(comment => box(comment, all.filter(one => one.ParentId === comment.CommentId)))}</div> : <EmptyState kind="noData" level={3} title={text('None')} text={found.MayWrite ? text('NoneText') : ''} />}
      {found.MayWrite ? <Suspense fallback={<Skeleton />}><Composer taskId={TaskId} mayWriteInternal={found.MayWriteInternal} onDone={answer => { put(answer); reload(); }} /></Suspense> : <p className="lz-soft">{text('ReadOnly')}</p>}
      {looked ? <Versions comment={looked} tasks={found.named} onClose={() => setLooked(null)} /> : null}
      <ConfirmDialog open={removed !== null} danger title={text('RemoveAsk')} confirmText={text('Remove')} onCancel={() => setRemoved(null)} onConfirm={async () => { await ask('Tasks/Comment/Remove', { CommentId: removed!.CommentId }); setRemoved(null); showToast(text('WasRemoved')); setTurn(turn + 1); reload(); }}>{text('RemoveMeaning')}</ConfirmDialog>
    </div>
  );
}
