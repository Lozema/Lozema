/** @jsxImportSource react */
import { formatCount, formatNumber, type CountForms, type Language } from '@lozema/core';
import { useId, useRef, useState, type ReactNode } from 'react';
import { AiMark } from '../ai/ai';
import { Button, Callout, DatePicker, EmptyState, Field, NumberInput, SegmentedControl, Select, TextArea, TextInput, useReader, ValueChange, type ChangeValue, type ValueChangeProps } from '../index';
import { decisionsOf, type Choices, type ReviewChoice, type ReviewDecision } from './reviews';

const words = {
  ar: { none: 'لا اقتراحات للمراجعة', accept: 'قبول', change: 'تعديل', refuse: 'رفض', refuseAll: 'رفض الكل', save: 'حفظ القرارات', decided: 'راجعت # من #', sources: 'المصادر', why: 'السبب', value: 'القيمة التي تُحفظ', open: 'قرر في كل اقتراح أولًا', openText: 'لا يُحفظ شيء دون قرار منك.', failed: 'لم تُحفظ القرارات', failedText: 'قراراتك باقية هنا. حاول مرة أخرى.' },
  en: { none: 'No suggestions to review', accept: 'Accept', change: 'Change', refuse: 'Refuse', refuseAll: 'Refuse all', save: 'Save the decisions', decided: '# of # reviewed', sources: 'Sources', why: 'Why', value: 'The value that is saved', open: 'Decide about each suggestion first', openText: 'Nothing is saved without your decision.', failed: 'The decisions were not saved', failedText: 'They are still here. Try again.' },
} satisfies Record<Language, Record<string, string>>;
const proposalsText: CountForms = {
  ar: { zero: 'لا اقتراحات', one: 'اقتراح واحد', two: 'اقتراحان', few: '# اقتراحات', many: '# اقتراحًا', other: '# اقتراح' },
  en: { one: '# suggestion', other: '# suggestions' },
};

export interface AiProposal extends Pick<ValueChangeProps, 'before' | 'format'> {
  id: string;
  /** The name of the field. */
  label: string;
  /** What is proposed. */
  after: ChangeValue;
  type?: 'text' | 'number' | 'date' | undefined;
  /** The values that are allowed. Then a person chooses one of them instead of typing. */
  items?: readonly { value: string; text: string }[] | undefined;
  /** A longer text, such as a description. */
  long?: boolean | undefined;
  /** Why it is proposed. */
  reason?: ReactNode;
  /** Where it comes from, so that a person can check it. */
  sources?: readonly { text: string; href?: string | undefined }[] | undefined;
}
export interface AiReviewProps {
  /** What is reviewed, such as "Suggestions for the product". */
  label: string;
  proposals: readonly AiProposal[];
  /** Runs when each proposal has a decision and the person presses the button. While its promise runs, the button is busy. */
  onSave: (decisions: ReviewDecision[]) => unknown;
  /** Hears of every decision, such as to keep a draft of them. */
  onChange?: ((decisions: ReviewDecision[]) => void) | undefined;
  readOnly?: boolean | undefined;
}

/** What AI proposes for the fields of a record. A person accepts, changes or refuses each one, and nothing is saved before. */
export function AiReview({ label, proposals, onSave, onChange, readOnly = false }: AiReviewProps) {
  const reader = useReader();
  const own = words[reader.language];
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [choices, setChoices] = useState<Choices>({});
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [problem, setProblem] = useState<'open' | 'failed' | null>(null);
  if (!proposals.length) return <EmptyState kind="noData" title={own.none} text="" />;
  const isOpen = (one: AiProposal) => !choices[one.id] || (choices[one.id]!.choice === 'changed' && wrong.has(one.id));
  const count = proposals.filter(one => !isOpen(one)).length;
  const change = (next: Choices) => {
    setChoices(next);
    setProblem(null);
    onChange?.(decisionsOf(proposals, next));
  };
  const choose = (one: AiProposal, choice: ReviewChoice) => change({ ...choices, [one.id]: { choice, value: choice === 'changed' ? (choices[one.id]?.value ?? one.after) : choices[one.id]?.value } });
  const save = async () => {
    const at = proposals.findIndex(isOpen);
    if (at >= 0) {
      setProblem('open');
      list.current?.children[at]?.querySelector<HTMLElement>('[aria-invalid=true], input')?.focus();
      return;
    }
    setProblem(null);
    try {
      await onSave(decisionsOf(proposals, choices));
    } catch (error) {
      setProblem('failed');
      console.error(error);
    }
  };
  const edit = (one: AiProposal) => {
    const value = choices[one.id]?.value ?? null;
    const set = (next: ChangeValue, isWrong = false) => {
      setWrong(new Set([...wrong].filter(other => other !== one.id).concat(isWrong ? one.id : [])));
      change({ ...choices, [one.id]: { choice: 'changed', value: next } });
    };
    if (one.items) return <Select items={one.items} value={value as string | null} onChange={next => set(next)} />;
    if (one.type === 'number') return <NumberInput value={value as number | null} onChange={(next, found) => set(next, found !== null)} />;
    if (one.type === 'date') return <DatePicker value={value as string | null} onChange={(next, found) => set(next, found !== null)} />;
    const text = value === null ? '' : String(value);
    return one.long ? <TextArea value={text} onChange={next => set(next)} /> : <TextInput value={text} onChange={next => set(next)} />;
  };
  return (
    <section className="lz-ai-review" aria-labelledby={id}>
      <div className="lz-ai-head">
        <strong id={id}>{label}</strong>
        <AiMark />
        {readOnly ? <span className="lz-muted">{formatCount(proposals.length, proposalsText, reader)}</span> : (
          <>
            <output className="lz-muted">{own.decided.replace('#', formatNumber(count, reader)).replace('#', formatNumber(proposals.length, reader))}</output>
            <Button size="sm" onClick={() => change(Object.fromEntries(proposals.map(one => [one.id, { choice: 'refused' as const }])))}>{own.refuseAll}</Button>
          </>
        )}
      </div>
      <ul ref={list}>
        {proposals.map(one => {
          const choice = choices[one.id]?.choice;
          return (
            <li key={one.id} data-choice={choice}>
              <div className="lz-ai-proposal">
                <strong>{one.label}</strong>
                <ValueChange before={one.before ?? null} after={one.after} type={one.type} format={one.format ?? (one.items ? value => one.items!.find(item => item.value === value)?.text ?? String(value) : undefined)} wrap={one.long} />
                {one.reason ? <p><span className="lz-sr">{own.why}: </span>{one.reason}</p> : null}
                {one.sources?.length ? (
                  <p className="lz-ai-sources">
                    <span>{own.sources}:</span>
                    {one.sources.map(source => (source.href ? <a key={source.text} href={source.href}>{source.text}</a> : <span key={source.text}>{source.text}</span>))}
                  </p>
                ) : null}
              </div>
              {readOnly ? null : (
                <SegmentedControl
                  label={one.label}
                  items={[{ value: 'accepted', text: own.accept, icon: 'check' }, { value: 'changed', text: own.change, icon: 'edit' }, { value: 'refused', text: own.refuse, icon: 'x' }]}
                  value={(choice ?? '') as ReviewChoice}
                  onChange={next => choose(one, next)}
                />
              )}
              {choice === 'changed' && !readOnly ? <Field label={own.value}>{edit(one)}</Field> : null}
            </li>
          );
        })}
      </ul>
      {problem ? <Callout tone={problem === 'open' ? 'warning' : 'danger'} title={own[problem]} announce>{own[`${problem}Text`]}</Callout> : null}
      {readOnly ? null : <div><Button variant="main" onClick={save}>{own.save}</Button></div>}
    </section>
  );
}
