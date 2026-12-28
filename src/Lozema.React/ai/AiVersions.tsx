/** @jsxImportSource react */
import { useState } from 'react';
import { Button, ConfirmDialog, IconButton } from '../index';
import { isRunning, type AiState } from './answers';
import { usePlace } from './notices';
import { useWords } from './words';

export interface AiVersionsProps {
  /** How many versions the page holds. */
  count: number;
  /** The one that is shown, counted from 0. */
  at: number;
  onShow: (at: number) => void;
  /** Asks the same question once more. */
  onAgain?: (() => void) | undefined;
  state?: AiState | undefined;
  /** A person changed the shown version, and the page would lose it. Then a question comes first. A page with `useAiAnswer` keeps every version and does not need it. */
  isChanged?: boolean | undefined;
}

/** Goes between the versions of an answer, and asks for one more. */
export function AiVersions({ count, at, onShow, onAgain, state = 'done', isChanged = false }: AiVersionsProps) {
  const words = useWords();
  const place = usePlace();
  const [isAsking, setAsking] = useState(false);
  const running = isRunning(state);
  return (
    <>
      {count > 1 ? (
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, not for buttons
        <span role="group" aria-label={words.versions} className="lz-ai-versions">
          <IconButton icon="back" size="sm" label={words.before} aria-disabled={running || at <= 0 || undefined} onClick={() => onShow(at - 1)} />
          <output className="lz-num">{place(at, count)}</output>
          <IconButton icon="next" size="sm" label={words.after} aria-disabled={running || at >= count - 1 || undefined} onClick={() => onShow(at + 1)} />
        </span>
      ) : null}
      {onAgain ? <Button size="sm" icon="refresh" busy={running} onClick={() => (isChanged ? setAsking(true) : onAgain())}>{words.again}</Button> : null}
      <ConfirmDialog open={isAsking} title={words.replaceTitle} confirmText={words.again} cancelText={words.keep} onCancel={() => setAsking(false)} onConfirm={() => {
        setAsking(false);
        onAgain?.();
      }}>
        {words.replaceText}
      </ConfirmDialog>
    </>
  );
}
