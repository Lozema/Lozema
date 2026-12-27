/** @jsxImportSource react */
import type { AnyIcon } from '@lozema/core';
import { NoticeList, type NoticeAction, type NoticeGroup, type ShellNotice } from '@lozema/react/notice-list';
import { createRoot } from 'react-dom/client';
import { inPage } from '../Shared/page.tsx';

/* It opens on every page, also where nothing of the framework is, so it asks the server by itself. Of page.tsx it may use only what needs nothing of the framework. */
interface Place {
  place: HTMLElement;
  services: URL;
  pages: URL;
  token: () => string;
  /** Shows how many are unread. The script of the page has the function, so this one does not bring it again. */
  showUnread: (count: number) => void;
}
interface Bell {
  Notices: { Id: number; Icon: string; Text: string; Address: string; Time: string; IsNew: boolean; Group: string; IsHigh: boolean; Actions: { Id: string; Text: string; Look: NonNullable<NoticeAction['variant']>; NeedsReason: boolean }[] }[];
  Groups: { Id: string; Title: string; Unread: number }[];
  Unread: number;
}
interface Answer { Error?: { Message?: string } }

/** Asks for the notices each time that the list opens, and draws them. */
export function noticePanel({ place, services, pages, token, showUnread }: Place): () => Promise<void> {
  const root = createRoot(place);
  const post = async <Response,>(service: string, request: object): Promise<Response> => {
    const answer = await fetch(new URL(`Notices/Notice/${service}`, services), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token(), 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify(request) });
    const content = (await answer.json().catch(() => ({}))) as Response & Answer;
    /* When the session ended, the answer is the page to sign in. */
    if (!answer.ok || answer.redirected || content.Error) throw new Error(content.Error?.Message ?? '');
    return content;
  };
  const act = async ({ id }: ShellNotice, action: NoticeAction, reason: string | undefined) => (await post<{ Text: string }>('Act', { NoticeId: Number(id), Action: action.id, Reason: reason })).Text;
  return async () => {
    const bell = await post<Bell>('Latest', {});
    const notices = bell.Notices.map((one): ShellNotice => ({
      id: String(one.Id), icon: one.Icon as AnyIcon, text: one.Text, href: new URL(one.Address.slice(1), pages).href, time: one.Time, unread: one.IsNew, group: one.Group, priority: one.IsHigh ? 'high' : 'normal',
      actions: one.Actions.map(({ Id, Text, Look, NeedsReason }) => ({ id: Id, text: Text, variant: Look, reason: NeedsReason ? 'needed' : undefined })),
    }));
    const groups = bell.Groups.map(({ Id, Title, Unread }): NoticeGroup => ({ id: Id, title: Title, unread: Unread }));
    showUnread(bell.Unread);
    root.render(inPage(<NoticeList notices={notices} groups={groups} onAct={act} onRead={() => showUnread(Number(document.querySelector<HTMLElement>('[data-lz-unread]')?.dataset['lzUnread']) - 1)} />));
  };
}
