import { resolveUrl, stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';
import type { State } from '../client.ts';
import type { TaskFile } from '../Files/files.ts';

export interface Reactions { Reaction: string; People: string[]; IsMine: boolean }
/** TaskComment of the server. */
export interface Comment {
  CommentId: number;
  TaskId: number;
  ParentId?: number;
  UserId: number;
  UserName: string;
  /** A rule wrote it with the rights of this person. */
  ByRule: boolean;
  IsInternal: boolean;
  /** Missing for one that was removed. */
  Html?: string;
  InsertDate: string;
  EditedDate?: string;
  RemovedDate?: string;
  PinnedDate?: string;
  Version: number;
  Mentions: number[];
  Reactions: Reactions[];
  Files: TaskFile[];
  MayEdit: boolean;
  MayRemove: boolean;
}
export interface NamedTask { TaskId: number; Title: string; State: State }
export interface Comments extends ServiceResponse {
  Comments: Comment[];
  Pinned: Comment[];
  HasOlder: boolean;
  Tasks: NamedTask[];
  Counts: { Comments: number; New: number; ReadTo?: number };
  ReactionNames: Record<string, string>;
  MayWrite: boolean;
  MayWriteInternal: boolean;
  MayPin: boolean;
}
export interface OneComment extends ServiceResponse { Comment: Comment; Tasks: NamedTask[] }

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskComments.${key}`), ...values);

/** Puts new comments among the others and keeps the order in which they were written. One that is there already is replaced. */
export function joined(all: readonly Comment[], added: readonly Comment[]): Comment[] {
  const byId = new Map([...all, ...added].map(comment => [comment.CommentId, comment]));
  return [...byId.values()].toSorted((a, b) => a.CommentId - b.CommentId);
}

const NUMBER = /\bT-(\d{1,9})\b/g;
/** Turns T-1042 in a stored text into a link, for the tasks that the reader sees. What stands in a link already stays as it is. */
export function withLinks(html: string, tasks: ReadonlyMap<number, NamedTask>): string {
  if (!tasks.size || !html.includes('T-')) return html;
  const box = document.createElement('template');
  box.innerHTML = html;
  const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_TEXT);
  const found: Text[] = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement?.closest('a')) found.push(walker.currentNode as Text);
  for (const node of found) {
    const pieces: (Node | string)[] = [];
    let last = 0;
    for (const match of node.data.matchAll(NUMBER)) {
      const task = tasks.get(Number(match[1]));
      if (!task) continue;
      const link = Object.assign(document.createElement('a'), { href: resolveUrl(`~/tasks/${task.TaskId}`), title: task.Title, dir: 'ltr', textContent: match[0] });
      if (task.State === 'done' || task.State === 'cancelled') link.className = 'task-named-done';
      pieces.push(node.data.slice(last, match.index), link);
      last = match.index + match[0].length;
    }
    if (pieces.length) node.replaceWith(...pieces, node.data.slice(last));
  }
  return box.innerHTML;
}

/** What somebody has typed and not sent. */
export interface Draft { html: string; people: { id: number; name: string }[]; isInternal: boolean }
export const noDraft: Draft = { html: '', people: [], isInternal: false };
/* It stays in this window until it is sent, also when the panel of the task is closed. */
const storage = {
  read(key: string): Draft {
    try { return JSON.parse(sessionStorage.getItem(key) ?? 'null') as Draft | null ?? noDraft; } catch { return noDraft; }
  },
  write(key: string, draft: Draft | null) {
    try { if (draft?.html) sessionStorage.setItem(key, JSON.stringify(draft)); else sessionStorage.removeItem(key); } catch { /* A full or closed storage only costs the draft. */ }
  },
};
export const readDraft = storage.read;
export const writeDraft = storage.write;

/** The people who were chosen from the list and whose name still stands in the text. */
export const namedIn = ({ html, people }: Draft): number[] => {
  const words = new DOMParser().parseFromString(html, 'text/html').body.textContent;
  return [...new Set(people.filter(person => words.includes(`@${person.name}`)).map(person => person.id))];
};
