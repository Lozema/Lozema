/** @jsxImportSource react */
import { formatAgo, formatNumber } from '@lozema/core';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge, Button, Field, Icon, TextArea, useDateSettings, useReader } from '../index';
import type { NoticeAction, NoticeGroup, ShellNotice } from '../shell/AppShell';
import { useWords } from './words';

export interface NoticeListProps {
  /** The newest first. Important ones come first in their group. */
  notices: readonly ShellNotice[];
  /** The groups in their order. Without them, or when all notices are in one group, there is one list. */
  groups?: readonly NoticeGroup[] | undefined;
  /**
   * A button of a notice was pressed. Send the id of the action to the server, which checks everything again.
   * The text that comes back takes the place of the buttons, also when somebody else was faster. An error is shown, and the buttons stay.
   */
  onAct?: ((notice: ShellNotice, action: NoticeAction, reason: string | undefined) => Promise<string | void>) | undefined;
  /** A decision has read an unread notice, and `lozema:notice` was sent as after opening one. Lower the number of the bell here. `AppShell` does it by itself. */
  onRead?: ((notice: ShellNotice) => void) | undefined;
  /** In place of the words for a list without notices. */
  empty?: ReactNode;
}

const idsOf = ({ actions = [] }: ShellNotice) => actions.map(({ id }) => id).join('\n');
const highFirst = (notices: readonly ShellNotice[]) => notices.toSorted((one, two) => Number(two.priority === 'high') - Number(one.priority === 'high'));

function Actions({ notice, textId, onAct, onDone }: { notice: ShellNotice; textId: string; onAct: NonNullable<NoticeListProps['onAct']>; onDone: () => void }) {
  const words = useWords();
  const area = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState<NoticeAction | null>(null);
  const [reason, setReason] = useState('');
  const [isMissing, setMissing] = useState(false);
  const [running, setRunning] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /* It belongs to these buttons. When the server offers others, they show again. */
  const [answer, setAnswer] = useState<{ of: string; text: string } | null>(null);
  const actions = notice.actions ?? [];
  const isAnswered = answer !== null && (actions.length === 0 || answer.of === idsOf(notice));

  const act = async (action: NoticeAction) => {
    if (running !== null) return;
    setRunning(action.id);
    setProblem(null);
    try {
      const text = await onAct(notice, action, action.reason ? reason.trim() || undefined : undefined);
      /* The buttons go away, and the focus must not go with them. */
      if (area.current?.contains(document.activeElement)) area.current.closest('li')?.querySelector<HTMLElement>('.lz-notice')?.focus();
      setAsking(null);
      setReason('');
      setAnswer({ of: idsOf(notice), text: text ?? words.done });
      onDone();
    } catch (error) {
      /* The words of the browser about a lost connection are for developers. */
      setProblem(error instanceof Error && !(error instanceof TypeError) && error.message ? error.message : words.failed);
    } finally {
      setRunning(null);
    }
  };
  const press = (action: NoticeAction) => {
    if (!action.reason) return act(action);
    setProblem(null);
    setMissing(false);
    setAsking(action);
    return undefined;
  };
  const stop = () => {
    const at = actions.findIndex(({ id }) => id === asking?.id);
    setAsking(null);
    setProblem(null);
    requestAnimationFrame(() => area.current?.querySelectorAll('button')[at]?.focus());
  };
  const send = (action: NoticeAction) => {
    if (action.reason === 'needed' && !reason.trim()) {
      setMissing(true);
      area.current?.querySelector('textarea')?.focus();
      return undefined;
    }
    return act(action);
  };
  const type = (event: KeyboardEvent) => {
    /* The arrows belong to the text here, not to the list. Escape closes the question first, then the list. */
    event.stopPropagation();
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    stop();
  };

  return (
    <div className="lz-notice-act" ref={area}>
      {isAnswered || asking || !actions.length ? null : (
        <div>{actions.map(action => <Button key={action.id} size="sm" variant={action.variant} busy={running === action.id} aria-disabled={(running !== null && running !== action.id) || undefined} aria-describedby={textId} onClick={() => press(action)}>{action.text}</Button>)}</div>
      )}
      {asking && !isAnswered ? (
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it keeps the keys of the field from the list around it
        <div className="lz-notice-reason" onKeyDown={type}>
          <Field label={words.reason} required={asking.reason === 'needed'} error={isMissing ? words.needed : undefined}>
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens by a button and takes its place */}
            <TextArea rows={2} value={reason} autoFocus onChange={text => { setReason(text); setMissing(false); }} />
          </Field>
          <div>
            <Button size="sm" variant={asking.variant} busy={running !== null} aria-describedby={textId} onClick={() => send(asking)}>{asking.text}</Button>
            <Button size="sm" variant="quiet" aria-disabled={running !== null || undefined} onClick={stop}>{words.cancel}</Button>
          </div>
        </div>
      ) : null}
      <p aria-live="polite">{isAnswered ? <><Icon name="check" />{answer.text}</> : null}</p>
      {problem ? <p className="lz-field-error" role="alert"><Icon name="alert" />{problem}</p> : null}
    </div>
  );
}

/** Notices in groups, the important ones first, with buttons that decide without leaving the page. `AppShell` loads it when the bell is pressed. */
export function NoticeList({ notices, groups = [], onAct, onRead, empty }: NoticeListProps) {
  const words = useWords();
  const reader = useReader();
  const { now } = useDateSettings();
  const id = useId();
  /* What was read here before the page or the server says so. */
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [cleared, setCleared] = useState<readonly NoticeGroup[] | null>(null);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const latest = useRef({ notices, groups });
  useEffect(() => { latest.current = { notices, groups }; });
  useEffect(() => {
    const ending = new AbortController();
    document.addEventListener('lozema:notice', event => { setRead(before => new Set([...before, (event as CustomEvent<string>).detail])); }, { signal: ending.signal });
    document.addEventListener('lozema:notices', () => {
      setRead(new Set(latest.current.notices.map(one => one.id)));
      setCleared(latest.current.groups);
    }, { signal: ending.signal });
    return () => ending.abort();
  }, []);

  if (!notices.length) return <p className="lz-item lz-muted">{empty ?? words.none}</p>;
  const isFresh = (one: ShellNotice) => Boolean(one.unread) && !read.has(one.id);
  const done = (one: ShellNotice) => {
    if (!isFresh(one)) return;
    document.dispatchEvent(new CustomEvent('lozema:notice', { detail: one.id }));
    onRead?.(one);
  };
  const item = (one: ShellNotice) => {
    const textId = `${id}-${one.id}`;
    return (
      <li key={one.id}>
        <a className={`lz-item lz-notice${isFresh(one) ? ' lz-notice-new' : ''}`} data-lz-notice={one.id} href={one.href}>
          <Icon name={one.icon} />
          <span>
            <span id={textId}>{one.text}</span>
            <span className="lz-muted">{one.priority === 'high' ? <><Badge tone="warning">{words.high}</Badge> </> : null}{formatAgo(one.time, now ?? new Date(), reader)}<span className="lz-notice-state"> · {words.unread}</span></span>
          </span>
        </a>
        {onAct ? <Actions notice={one} textId={textId} onAct={onAct} onDone={() => done(one)} /> : null}
      </li>
    );
  };

  const known = new Set(groups.map(one => one.id));
  const parts = [...groups, { id: '', title: words.other } satisfies NoticeGroup]
    .map((group: NoticeGroup) => ({ group, own: highFirst(notices.filter(one => (one.group !== undefined && known.has(one.group) ? one.group : '') === group.id)) }))
    .filter(({ own }) => own.length > 0);
  if (parts.length === 1) return <ul>{parts[0]!.own.map(item)}</ul>;
  return parts.map(({ group, own }) => {
    const readHere = own.filter(one => one.unread && read.has(one.id)).length;
    const unread = group.unread === undefined ? own.filter(isFresh).length : cleared === groups ? 0 : Math.max(0, group.unread - readHere);
    const isOpen = !closed.has(group.id);
    const listId = `${id}-group-${group.id}`;
    return (
      <section key={group.id} className="lz-notice-group">
        <h3>
          <button type="button" className="lz-btn lz-btn-quiet lz-btn-sm" aria-expanded={isOpen} aria-controls={listId} onClick={() => setClosed(before => new Set(isOpen ? [...before, group.id] : [...before].filter(one => one !== group.id)))}>
            <Icon name="down" />
            <span>{group.title}</span>
            {unread ? <span className="lz-notice-count"><span className="lz-sr">{words.unread}: </span><bdi className="lz-num">{formatNumber(unread, reader)}</bdi></span> : null}
          </button>
        </h3>
        <ul id={listId} hidden={!isOpen}>{own.map(item)}</ul>
      </section>
    );
  });
}
