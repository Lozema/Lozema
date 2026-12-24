/** @jsxImportSource react */
import { Badge, Button, MenuButton, RelativeTime, type MenuEntry } from '@lozema/react';
import type { ReactNode } from 'react';
import { number } from '../parts.tsx';
import { FileCards } from '../Files/FileCards.tsx';
import { text, withLinks, type Comment, type NamedTask } from './comment.ts';

export interface CommentTools {
  reactions: Record<string, string>;
  tasks: ReadonlyMap<number, NamedTask>;
  mayWrite: boolean;
  mayPin: boolean;
  onAnswer: (comment: Comment) => void;
  onEdit: (comment: Comment) => void;
  onRemove: (comment: Comment) => void;
  onVersions: (comment: Comment) => void;
  onPin: (comment: Comment, pin: boolean) => void;
  onReact: (comment: Comment, reaction: string, on: boolean) => void;
}

/** What the server cleaned before it was stored, see RichText.cs. Only our own links are added to it. */
export const CommentText = ({ html, tasks }: { html: string; tasks: ReadonlyMap<number, NamedTask> }) =>
  // oxlint-disable-next-line react/no-danger -- stored text that the server has cleaned
  <div className="lz-rich-text task-text" dir="auto" dangerouslySetInnerHTML={{ __html: withLinks(html, tasks) }} />;

/** One comment. `children` are its answers. `editor` stands in the place of the text while somebody changes it. */
export function CommentBox({ comment, tools, isNew = false, isBrief = false, editor, children }: { comment: Comment; tools: CommentTools; isNew?: boolean; isBrief?: boolean; editor?: ReactNode; children?: ReactNode }) {
  const { reactions, tasks, mayWrite, mayPin } = tools;
  const isGone = Boolean(comment.RemovedDate);
  const mine = new Set(comment.Reactions.filter(one => one.IsMine).map(one => one.Reaction));
  const more: MenuEntry[] = [
    ...(mayPin && !comment.ParentId ? [{ text: text(comment.PinnedDate ? 'Unpin' : 'Pin'), icon: 'pin' as const, onSelect: () => tools.onPin(comment, !comment.PinnedDate) }] : []),
    ...(comment.MayEdit ? [{ text: text('Edit'), icon: 'edit' as const, onSelect: () => tools.onEdit(comment) }] : []),
    ...(comment.MayRemove ? [{ text: text('Remove'), icon: 'trash' as const, danger: true, onSelect: () => tools.onRemove(comment) }] : []),
  ];
  return (
    <article className="task-comment" id={isBrief ? undefined : `comment-${comment.CommentId}`} data-comment={comment.CommentId} data-internal={comment.IsInternal || undefined} aria-label={text('By', comment.UserName)}>
      <header>
        <strong><bdi>{comment.UserName}</bdi></strong>
        <span className="lz-soft"><RelativeTime value={comment.InsertDate} /></span>
        {isNew ? <Badge tone="info">{text('New')}</Badge> : null}
        {comment.IsInternal ? <Badge tone="warning" icon="lock">{text('Internal')}</Badge> : null}
        {comment.PinnedDate ? <Badge icon="pin">{text('Pinned')}</Badge> : null}
        {comment.ByRule ? <Badge icon="refresh">{text('ByRule')}</Badge> : null}
        {comment.EditedDate && !isGone ? <Button size="sm" variant="quiet" onClick={() => tools.onVersions(comment)}>{text('Edited')}</Button> : null}
      </header>
      {editor ?? (isGone ? <p className="lz-soft">{text('Gone')}</p> : <>
        {comment.Html ? <CommentText html={comment.Html} tasks={tasks} /> : null}
        {comment.Files.length ? <FileCards files={comment.Files} /> : null}
        {isBrief ? null : (
          <div className="task-comment-tools">
            {comment.Reactions.map(one => <Button key={one.Reaction} size="sm" aria-pressed={one.IsMine} disabled={!mayWrite} title={one.People.join('، ')} onClick={() => tools.onReact(comment, one.Reaction, !one.IsMine)}>{reactions[one.Reaction] ?? one.Reaction} {number(one.People.length)}</Button>)}
            {mayWrite ? <>
              <Button size="sm" variant="quiet" onClick={() => tools.onAnswer(comment)}>{text('Answer')}</Button>
              <MenuButton size="sm" variant="quiet" label={text('React')} items={Object.entries(reactions).map(([key, name]) => ({ text: name, choice: 'many' as const, checked: mine.has(key), onSelect: () => tools.onReact(comment, key, !mine.has(key)) }))} />
              {more.length ? <MenuButton size="sm" variant="quiet" icon="more" iconOnly label={text('More', comment.UserName)} items={more} /> : null}
            </> : null}
          </div>
        )}
      </>)}
      {children}
    </article>
  );
}
