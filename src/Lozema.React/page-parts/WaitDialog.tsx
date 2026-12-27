/** @jsxImportSource react */
import { useId, useState, type ReactNode } from 'react';
import { Button, Callout, dialogParts, ProgressBar, Spinner } from '../index';
import { useWords } from './words';

const { Modal } = dialogParts;

export interface WaitDialogProps {
  open: boolean;
  /** What is going on: "Importing the products". */
  title: string;
  /** The part of the step that runs now: "File 3 of 12". */
  step?: string | undefined;
  /** How much is done, out of `max`. Without it the length is not known, and a wheel turns. */
  value?: number | undefined;
  max?: number | undefined;
  /** Adds the button that stops the step. While its promise runs the button waits. Without it nobody can leave the dialog, so give it to every step that can be stopped. */
  onCancel?: (() => unknown) | undefined;
  /** Milliseconds before it is seen, so that a fast step does not make it flash. The page is off from the start. */
  delay?: number | undefined;
  /** What will happen, or what is safe to do meanwhile. */
  children?: ReactNode;
}

/** A long step that the page has to wait for. The page closes it when the step is done. */
export function WaitDialog({ open, ...props }: WaitDialogProps) {
  return open ? <OpenWait {...props} /> : null;
}

function OpenWait({ title, step, value, max = 1, onCancel, delay = 400, children }: Omit<WaitDialogProps, 'open'>) {
  const words = useWords();
  const id = useId();
  const [isStopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancel = async () => {
    if (isStopping || !onCancel) return;
    setStopping(true);
    setError(null);
    /* When stopping fails the step still runs, and the button can be pressed again. */
    try {
      await onCancel();
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : words.notStopped);
    } finally {
      setStopping(false);
    }
  };
  return (
    <Modal className="lz-dialog-sm lz-dialog-ask lz-wait-box" style={{ '--lz-wait': `${delay}ms` }} titleId={id} onAsk={() => void cancel()}>
      <div className="lz-dialog-box">
        <header className="lz-dialog-head"><h2 id={id}>{title}</h2></header>
        <div className="lz-dialog-body">
          {value === undefined ? <Spinner large label={step} /> : <ProgressBar label={step ?? title} value={value} max={max} />}
          {children ? <div className="lz-muted">{children}</div> : null}
          {error ? <Callout tone="danger" title={error} announce /> : null}
        </div>
        {onCancel ? <footer className="lz-dialog-foot"><Button busy={isStopping} onClick={() => void cancel()}>{isStopping ? words.cancelling : words.cancel}</Button></footer> : null}
      </div>
    </Modal>
  );
}
