/** @jsxImportSource react */
import { place } from '@lozema/core';
import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { KeyValueList, type Fact } from '../content/content';
import { Button, dialogParts, Icon, IconButton, Spinner, useTexts, type ButtonProps } from '../index';
import { useIsWide } from '../shared/useIsWide';
import { usePopover } from '../shared/usePopover';
import { useWords } from './words';

export interface QuickFacts {
  /** Without a title the facts stand right below the name. */
  title?: string | undefined;
  facts: readonly Fact[];
}
export interface QuickRelated {
  /** The id that `load` gets when it is pressed. */
  id: string;
  text: string;
  /** Such as "Customer" or "Last order". */
  detail?: string | undefined;
}
export interface QuickAction {
  id: string;
  /** The name of what it does: "Approve". */
  text: string;
  variant?: ButtonProps['variant'];
}
/** What the server says about a record, in short. */
export interface QuickRecord {
  title: string;
  /** A second line, such as the number and the place. */
  summary?: ReactNode;
  /** A picture or an `Avatar` before the name. */
  image?: ReactNode;
  /** Such as a `Badge`. */
  status?: ReactNode;
  groups?: readonly QuickFacts[] | undefined;
  /** Records that open in the same place, with a way back. */
  related?: readonly QuickRelated[] | undefined;
  /** Only those that the person may use now. Leave the others out. */
  actions?: readonly QuickAction[] | undefined;
  /** The page of the record. */
  href?: string | undefined;
}
export interface QuickViewProps {
  /** The record that opens first. */
  record: string;
  /** The page of the record, for the link. */
  href: string;
  /** The words of the link. */
  children: string;
  /** Asks the server for a record, also for a related one. It is asked once for each, and again after an action. */
  load: (id: string) => Promise<QuickRecord>;
  /**
   * A button was pressed. Send its id to the server, which checks right and state again.
   * The text that comes back is shown, and the record is asked for again. An error is shown, and nothing changes.
   */
  onAct?: ((action: QuickAction, record: string) => Promise<string | void>) | undefined;
}

/* The pointer must rest before the card shows, and may then cross the gap to it. */
const REST_MS = 400;
const LEAVE_MS = 250;
const { Modal } = dialogParts;
/* The words of the browser about a lost connection are for developers. */
interface Note { of: string; text: string }
const said = (error: unknown, otherwise: string) => (error instanceof Error && !(error instanceof TypeError) && error.message ? error.message : otherwise);

interface CardProps {
  titleId: string;
  name: string;
  first: string;
  load: QuickViewProps['load'];
  onAct: QuickViewProps['onAct'];
  onClose: () => void;
}
function Card({ titleId, name, first, load, onAct, onClose }: CardProps) {
  const words = useWords();
  const texts = useTexts();
  const box = useRef<HTMLDivElement>(null);
  /* The way in. The last one is shown. */
  const [path, setPath] = useState<readonly { id: string; name: string }[]>([{ id: first, name }]);
  const [known, setKnown] = useState<ReadonlyMap<string, QuickRecord>>(new Map());
  /* Each belongs to one record: an answer may come when another one is shown. */
  const [failed, setFailed] = useState<Note | null>(null);
  const [answered, setAnswered] = useState<Note | null>(null);
  const [refused, setRefused] = useState<Note | null>(null);
  const [running, setRunning] = useState<string | null>(null);
  const isGone = useRef(false);
  /* A second press may come before the page has drawn the first. */
  const isRunning = useRef(false);
  const at = path.at(-1)!;
  const shown = known.get(at.id);
  const [problem, answer, refusal] = [failed, answered, refused].map(note => (note?.of === at.id ? note.text : null));

  const ask = async (id: string) => {
    try {
      const record = await load(id);
      if (isGone.current) return;
      setKnown(before => new Map(before).set(id, record));
      setFailed(null);
    } catch (error) {
      if (!isGone.current) setFailed({ of: id, text: said(error, words.failed) });
    }
  };
  const start = useEffectEvent(() => { void Promise.resolve(first).then(ask); });
  useEffect(() => {
    isGone.current = false;
    start();
    return () => { isGone.current = true; };
  }, []);

  const go = (next: readonly { id: string; name: string }[]) => {
    setPath(next);
    setFailed(null);
    setAnswered(null);
    setRefused(null);
    const { id } = next.at(-1)!;
    if (!known.has(id)) void ask(id);
    /* What was pressed is gone. The name of what is shown now is read out. */
    box.current?.querySelector<HTMLElement>('.lz-quick-name')?.focus();
  };
  const act = async (action: QuickAction) => {
    if (!onAct || isRunning.current) return;
    isRunning.current = true;
    setRunning(action.id);
    setRefused(null);
    setAnswered(null);
    const of = at.id;
    try {
      const text = await onAct(action, of);
      if (isGone.current) return;
      setAnswered({ of, text: text ?? words.done });
      /* The button may not come back, and the focus must not go with it. */
      if (box.current?.querySelector('.lz-quick-actions')?.contains(document.activeElement)) box.current.querySelector<HTMLElement>('.lz-quick-name')?.focus();
      await ask(of);
    } catch (error) {
      if (!isGone.current) setRefused({ of, text: said(error, words.notDone) });
    } finally {
      isRunning.current = false;
      if (!isGone.current) setRunning(null);
    }
  };

  const above = path.at(-2);
  return (
    <div className="lz-quick" ref={box}>
      <header>
        {above ? <IconButton icon="back" size="sm" label={words.back.replace('#', () => above.name)} onClick={() => go(path.slice(0, -1))} /> : null}
        {shown?.image}
        <div>
          <strong id={titleId} className="lz-quick-name" data-first tabIndex={-1}>{shown?.title ?? at.name}</strong>
          {shown?.summary ? <p className="lz-muted">{shown.summary}</p> : null}
        </div>
        {shown?.status}
        <IconButton icon="x" size="sm" label={texts.close} onClick={onClose} />
      </header>
      <div className="lz-quick-body" aria-busy={!shown && !problem ? true : undefined}>
        {problem ? <div role="alert"><p>{problem}</p><Button size="sm" onClick={() => { setFailed(null); void ask(at.id); }}>{texts.tryAgain}</Button></div> : null}
        {!shown && !problem ? <Spinner label={texts.loading} /> : null}
        {shown?.groups?.map(({ title, facts }, index) => (
          <section key={title ?? index}>
            {title ? <h3>{title}</h3> : null}
            <KeyValueList items={facts} />
          </section>
        ))}
        {shown?.related?.length ? (
          <ul>
            {shown.related.map(({ id, text, detail }) => (
              <li key={id}>
                <button type="button" onClick={() => go([...path, { id, name: text }])}>
                  <span><bdi>{text}</bdi>{detail ? <span className="lz-muted">{detail}</span> : null}</span>
                  <Icon name="next" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p aria-live="polite">{answer}</p>
        {refusal ? <p className="lz-field-error" role="alert"><Icon name="alert" />{refusal}</p> : null}
      </div>
      {shown && (shown.href || (onAct && shown.actions?.length)) ? (
        <footer className="lz-quick-actions">
          {onAct ? shown.actions?.map(action => <Button key={action.id} size="sm" variant={action.variant} busy={running === action.id} aria-disabled={(running !== null && running !== action.id) || undefined} onClick={() => void act(action)}>{action.text}</Button>) : null}
          {shown.href ? <Button size="sm" variant="quiet" href={shown.href}>{words.open}</Button> : null}
        </footer>
      ) : null}
    </div>
  );
}

interface PanelProps {
  id: string;
  titleId: string;
  anchor: RefObject<HTMLElement | null>;
  /** Counts how often the button asked for the focus. The mouse alone never takes it. */
  asked: number;
  onClose: (giveBack: boolean) => void;
  onHold: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  children: ReactNode;
}
function Panel({ id, titleId, anchor, asked, onClose, onHold, children, ...pointer }: PanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  usePopover({ panel, anchor, onClose: () => onClose(false) });
  useEffect(() => { if (asked) panel.current?.querySelector<HTMLElement>('.lz-quick-name')?.focus(); }, [asked]);
  /* It grows when the answer comes, and may then need the other side of the link. */
  useEffect(() => {
    const [element, link] = [panel.current!, anchor.current!];
    const watcher = new ResizeObserver(() => place(element, link));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [anchor]);
  /* Opened by the pointer the focus is still on the page, and Escape closes it all the same. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      onClose(panel.current?.contains(document.activeElement) ?? false);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-element-interactions -- the page stays usable, which a dialog element would not allow beside its link
    <div role="dialog"
      ref={panel} id={id} aria-labelledby={titleId} popover="manual" className="lz-pop lz-quick-pop" {...pointer}
      onPointerDown={onHold} onFocus={onHold}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && !anchor.current?.contains(event.relatedTarget)) onClose(false);
      }}
    >
      {children}
    </div>
  );
}

/** A link to a record that shows the record in short: rest the mouse on it, or press the button beside it. Related records open in the same place. */
export function QuickView({ record, href, children, load, onAct }: QuickViewProps) {
  const words = useWords();
  const id = useId();
  const isWide = useIsWide();
  const anchor = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /* `rest`: it goes when the pointer leaves. `hold`: it stays until it is closed. */
  const [state, setState] = useState<'closed' | 'rest' | 'hold'>('closed');
  const [asked, setAsked] = useState(0);
  const [close] = useState(() => (giveBack: boolean) => {
    clearTimeout(timer.current);
    setState('closed');
    setAsked(0);
    if (giveBack) button.current?.focus();
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  const later = (work: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(work, ms);
  };
  const stay = () => clearTimeout(timer.current);
  const leave = () => later(() => setState(now => (now === 'rest' ? 'closed' : now)), LEAVE_MS);
  const hold = () => { stay(); setState('hold'); };
  const isOpen = state !== 'closed';
  const titleId = `${id}-title`;
  const card = <Card key={record} titleId={titleId} name={children} first={record} load={load} onAct={onAct} onClose={() => close(true)} />;
  return (
    <span
      className="lz-quick-link" ref={anchor}
      onPointerEnter={event => { if (event.pointerType !== 'touch' && isWide) later(() => setState(now => (now === 'closed' ? 'rest' : now)), REST_MS); }}
      onPointerLeave={leave}
    >
      <a href={href}>{children}</a>
      <IconButton
        ref={button} icon="eye" size="sm" label={words.show.replace('#', () => children)} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined}
        onClick={() => { if (state === 'hold') close(true); else { hold(); setAsked(asked + 1); } }}
      />
      {isOpen && isWide ? (
        <Panel id={id} titleId={titleId} anchor={anchor} asked={asked} onClose={close} onHold={hold} onPointerEnter={stay} onPointerLeave={leave}>{card}</Panel>
      ) : null}
      {isOpen && !isWide ? <Modal className="lz-quick-sheet" titleId={titleId} isLight onAsk={() => close(true)}>{card}</Modal> : null}
    </span>
  );
}
