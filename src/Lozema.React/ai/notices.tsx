/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { useState, type ReactNode } from 'react';
import { Button, Callout, Checkbox, Icon, useReader } from '../index';
import { classes } from '../shared/styles';
import { isRunning, type AiState } from './answers';
import { AI, STOP, useWords } from './words';

export interface AiMarkProps {
  /** A person has checked it since. */
  checked?: boolean | undefined;
  /** Other words, such as "Translated by AI". */
  children?: ReactNode;
}

/** Says in words that something was made by AI. It stands beside every such text, also after it was saved. */
export function AiMark({ checked = false, children }: AiMarkProps) {
  const words = useWords();
  return (
    <span className={classes('lz-ai-mark', checked && 'lz-ai-checked')}>
      <Icon name={checked ? 'check' : AI} />
      {children ?? words[checked ? 'checked' : 'mark']}
    </span>
  );
}

export interface AiNoticeProps {
  title?: string | undefined;
  /** What is made by AI here, and where the text of the person goes. */
  children?: ReactNode;
  /** The page with the rules of the company. */
  href?: string | undefined;
  /** Asks for consent. The answer is told to the page, which keeps it. `remember` is `true` when it should not be asked again. */
  onAccept?: ((remember: boolean) => void) | undefined;
  onDecline?: (() => void) | undefined;
  /** Offers not to ask again. */
  canRemember?: boolean | undefined;
}

/** Tells people that AI is used here, and asks for their consent where it is needed. */
export function AiNotice({ title, children, href, onAccept, onDecline, canRemember = false }: AiNoticeProps) {
  const words = useWords();
  const [remember, setRemember] = useState(false);
  const actions = onAccept || onDecline ? (
    <>
      {onAccept ? <Button variant="main" onClick={() => onAccept(remember)}>{words.accept}</Button> : null}
      {onDecline ? <Button onClick={onDecline}>{words.decline}</Button> : null}
      {onAccept && canRemember ? <Checkbox label={words.remember} checked={remember} onChange={setRemember} /> : null}
    </>
  ) : undefined;
  return (
    <div className="lz-ai-notice">
      <Callout title={title ?? words.noticeTitle} actions={actions}>
        {children ?? words.notice}
        {href ? <> <a href={href}>{words.details}</a></> : null}
      </Callout>
    </div>
  );
}

export interface AiAnswerProps {
  /** What is answered, such as "Description of the product". It is the name of this part of the page. */
  label: string;
  state: AiState;
  text: string;
  /** Draws the text another way, such as in a read-only `RichTextEditor`. Without it the text is shown as it is, never as markup. */
  children?: ((text: string) => ReactNode) | undefined;
  /** Why it failed, in words for the reader. */
  error?: string | undefined;
  onStop?: (() => void) | undefined;
  /** Buttons for a finished answer, such as `AiVersions`. */
  actions?: ReactNode;
}

const SPOKEN = { idle: null, waiting: 'begun', writing: 'begun', stopped: 'stopped', failed: null, done: 'done' } as const;

/** An answer while it is written and after. A screen reader hears the start and the end, not each word. */
export function AiAnswer({ label, state, text, children, error, onStop, actions }: AiAnswerProps) {
  const words = useWords();
  const running = isRunning(state);
  const spoken = SPOKEN[state];
  return (
    <section className="lz-ai-answer" aria-label={label} aria-busy={running || undefined} data-state={state}>
      <output className="lz-sr">{spoken ? `${label}: ${words[spoken]}` : null}</output>
      {state === 'idle' || (state === 'failed' && !text) ? null : (
        <div className="lz-ai-head">
          {text ? <AiMark /> : null}
          {running || state === 'stopped' ? <span className="lz-muted" aria-hidden="true">{words[state as 'waiting' | 'writing' | 'stopped']}</span> : null}
          {running && onStop ? <Button size="sm" icon={STOP} onClick={onStop}>{words.stop}</Button> : null}
        </div>
      )}
      {state === 'waiting' ? <div className="lz-ai-bones" aria-hidden="true"><span className="lz-bone" /><span className="lz-bone" /><span className="lz-bone" /></div> : null}
      {text ? <div className="lz-ai-text">{children ? children(text) : <p dir="auto">{text}</p>}</div> : null}
      {state === 'failed' ? <Callout tone="danger" title={words.failed} announce>{error ?? words.failedText}</Callout> : null}
      {!running && actions ? <div className="lz-ai-actions">{actions}</div> : null}
    </section>
  );
}

export const usePlace = () => {
  const reader = useReader();
  const words = useWords();
  return (at: number, count: number) => words.place.replace('#', formatNumber(at + 1, reader)).replace('#', formatNumber(count, reader));
};
