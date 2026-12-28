/** @jsxImportSource react */
import type { Language } from '@lozema/core';
import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { AiAnswer, AiButton, AiVersions, promptItems, useAiAnswer, type AiButtonProps, type AiSource, type QuickPrompt } from '../ai/ai';
import { Button, Callout, useReader } from '../index';
import { fieldTarget, type HeldText, type TextTarget } from './held';

const words = {
  ar: { button: 'مساعد الكتابة', whole: 'عن النص كله', part: 'عن الجزء المحدد', answer: 'اقتراح النص', takeAll: 'استبدال النص', takePart: 'استبدال الجزء المحدد', put: 'استخدام النص', after: 'إضافة بعده', drop: 'تجاهل', changed: 'تغيّر النص أثناء الكتابة', changedText: 'لن يُستبدل ما كتبته. يمكنك إضافة الاقتراح بعده.', used: 'أُدخل الاقتراح في النص.', undo: 'إرجاع نصي' },
  en: { button: 'Writing assistant', whole: 'About the whole text', part: 'About the marked part', answer: 'Suggested text', takeAll: 'Replace the text', takePart: 'Replace the marked part', put: 'Use the text', after: 'Add it after', drop: 'Discard', changed: 'The text has changed meanwhile', changedText: 'What you wrote is not replaced. You can add the suggestion after it.', used: 'The suggestion is in the text.', undo: 'Bring my text back' },
} satisfies Record<Language, Record<string, string>>;

export interface WritingQuestion {
  /** The `id` of what was chosen. */
  prompt: string;
  /** What it is about: the marked part, or the whole text. HTML when it comes from `RichTextEditor`. */
  text: string;
  isPart: boolean;
}
export interface AiWritingAssistantProps {
  /** The field: a `TextArea`, a `TextInput`, or a `RichTextEditor` together with `target`. */
  children: ReactNode;
  /** What people can ask for, such as shorter, friendlier or in English. */
  prompts: readonly QuickPrompt[];
  /** Asks the server of the page. The library speaks to no service. */
  ask: (question: WritingQuestion, signal: AbortSignal) => AiSource;
  /** The same ref as the `target` of a `RichTextEditor`. */
  target?: RefObject<TextTarget | null> | undefined;
  /** Draws a suggestion, such as in a read-only `RichTextEditor`. Without it the suggestion is shown as plain text. */
  renderSuggestion?: ((text: string) => ReactNode) | undefined;
  label?: string | undefined;
  disabled?: boolean | undefined;
}

function Ask({ prompts, onAsk, ...rest }: Pick<AiButtonProps, 'label' | 'state' | 'disabled' | 'onStop'> & { prompts: readonly QuickPrompt[]; onAsk: (prompt: string) => void }) {
  return <AiButton {...rest} size="sm" variant="quiet" items={promptItems(prompts, onAsk)} />;
}

/** Help with writing beside a field. The suggestion stands below it, and the text of the person changes only when that person takes it. */
export function AiWritingAssistant({ children, prompts, ask, target, renderSuggestion, label, disabled = false }: AiWritingAssistantProps) {
  const own = words[useReader().language];
  const box = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<HeldText | null>(null);
  /* What was put in, and what stood there before. */
  const [taken, setTaken] = useState<{ now: HeldText; before: string } | null>(null);
  const [isChanged, setChanged] = useState(false);
  const answer = useAiAnswer(ask);
  const find = () => (target ? target.current : fieldTarget(box.current));
  const start = (prompt: string) => {
    const part = find()?.hold();
    if (!part) return;
    setHeld(part);
    setTaken(null);
    setChanged(false);
    answer.start({ prompt, text: part.text, isPart: part.isPart });
  };
  const put = (now: HeldText | null, before: string) => {
    if (!now) return;
    setTaken({ now, before });
    setHeld(null);
    answer.clear();
  };
  const replace = () => {
    const now = held!.replace(answer.text);
    if (now) put(now, held!.text);
    else setChanged(true);
  };
  const drop = () => {
    setHeld(null);
    answer.clear();
    place.current?.querySelector('button')?.focus();
  };
  const isEmpty = held?.text.trim() === '';
  return (
    <div className="lz-ai-writing">
      <div ref={place} className="lz-ai-tools">
        <Ask label={label ?? own.button} state={answer.state} disabled={disabled} prompts={prompts} onAsk={start} onStop={answer.stop} />
        {held ? <span className="lz-muted">{isEmpty ? null : held.isPart ? own.part : own.whole}</span> : null}
        <output>{taken ? own.used : null}</output>
        {taken ? <Button size="sm" onClick={() => {
          taken.now.replace(taken.before);
          setTaken(null);
          find()?.focus();
        }}>{own.undo}</Button> : null}
      </div>
      <div ref={box} onInput={() => {
        /* After more typing the old text is no longer what should come back. */
        if (taken) setTaken(null);
      }}>{children}</div>
      {held && answer.state !== 'idle' ? (
        <AiAnswer label={own.answer} state={answer.state} text={answer.text} actions={
          <>
            {isChanged ? <Callout tone="warning" title={own.changed} announce>{own.changedText}</Callout> : null}
            {answer.text ? (
              <>
                {isChanged ? null : <Button size="sm" variant="main" icon="check" onClick={replace}>{isEmpty ? own.put : held.isPart ? own.takePart : own.takeAll}</Button>}
                {isEmpty && !isChanged ? null : <Button size="sm" variant={isChanged ? 'main' : 'default'} onClick={() => put(held.after(answer.text), '')}>{own.after}</Button>}
              </>
            ) : null}
            <AiVersions count={answer.versions.length} at={answer.at} state={answer.state} onShow={answer.show} onAgain={answer.again} />
            <Button size="sm" variant="quiet" onClick={drop}>{own.drop}</Button>
          </>
        }>{renderSuggestion}</AiAnswer>
      ) : null}
    </div>
  );
}
