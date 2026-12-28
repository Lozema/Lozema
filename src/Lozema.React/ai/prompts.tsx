/** @jsxImportSource react */
import type { AnyIcon } from '@lozema/core';
import { useId, useState } from 'react';
import { Button, Field, MenuButton, MultiSelect, NumberInput, Select, Switch, TextInput, type MenuEntry } from '../index';
import { AiButton } from './AiButton';
import { isRunning, type AiState } from './answers';
import { AI, STOP, useWords } from './words';

export interface QuickPrompt {
  /** What the page and its server know it by. The sentence for the model is written on the server. */
  id: string;
  /** What the reader sees, such as "Make it shorter". */
  text: string;
  icon?: AnyIcon | undefined;
  /** Kinds of it, such as the languages of "Translate". */
  items?: readonly QuickPrompt[] | undefined;
}
export interface QuickPromptsProps {
  /** What they are for, such as "Help with the description". */
  label: string;
  prompts: readonly QuickPrompt[];
  onChoose: (id: string) => void;
  state?: AiState | undefined;
  onStop?: (() => void) | undefined;
  /** So many stand beside each other. The rest is in a menu. */
  most?: number | undefined;
  disabled?: boolean | undefined;
}

/** The entries of a menu for ready questions. */
export const promptItems = (prompts: readonly QuickPrompt[], onChoose: (id: string) => void): MenuEntry[] =>
  prompts.map(({ id, text, icon, items }) => (items ? { text, icon, items: promptItems(items, onChoose) } : { text, icon, onSelect: () => onChoose(id) }));

/** Ready questions, each one press away. */
export function QuickPrompts({ label, prompts, onChoose, state = 'idle', onStop, most = 4, disabled = false }: QuickPromptsProps) {
  const words = useWords();
  const running = isRunning(state);
  const off = disabled || running || undefined;
  /* One alone in a menu would only cost a press. */
  const count = prompts.length <= most + 1 ? prompts.length : most;
  const rest = prompts.slice(count);
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, not for buttons
    <div role="group" aria-label={label} className="lz-ai-prompts">
      {prompts.slice(0, count).map(({ id, text, icon = AI, items }) =>
        items && !off ? <MenuButton key={id} size="sm" label={text} icon={icon} items={promptItems(items, onChoose)} /> : <Button key={id} size="sm" icon={icon} aria-disabled={off} onClick={() => onChoose(id)}>{text}</Button>,
      )}
      {rest.length ? off ? <Button size="sm" aria-disabled>{words.more}</Button> : <MenuButton size="sm" label={words.more} items={promptItems(rest, onChoose)} /> : null}
      {running && onStop ? <Button size="sm" variant="quiet" icon={STOP} onClick={onStop}>{words.stop}</Button> : null}
    </div>
  );
}

export type PromptValue = string | number | boolean | readonly string[] | null;
interface PartCommon {
  id: string;
  label: string;
  hint?: string | undefined;
  required?: boolean | undefined;
}
export type PromptPart = PartCommon & (
  | { kind: 'choice' | 'choices'; items: readonly { value: string; text: string }[] }
  | { kind: 'text'; maxLength?: number | undefined }
  | { kind: 'number'; min?: number | undefined; max?: number | undefined; unit?: string | undefined }
  | { kind: 'switch' }
);
export type PromptValues = Readonly<Record<string, PromptValue>>;

export interface GuidedPromptProps {
  label: string;
  /** What can be chosen: the kind of text, its length, its reader. */
  parts: readonly PromptPart[];
  values: PromptValues;
  onChange: (values: PromptValues) => void;
  /** Gets the choices, not a sentence. The server checks them and writes the question for the model. */
  onAsk: (values: PromptValues) => void;
  state?: AiState | undefined;
  onStop: () => void;
  askLabel?: string | undefined;
}

const isEmpty = (value: PromptValue | undefined) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

/** Choices that make up a question, for people who do not know how to ask. */
export function GuidedPrompt({ label, parts, values, onChange, onAsk, state = 'idle', onStop, askLabel }: GuidedPromptProps) {
  const words = useWords();
  const id = useId();
  const [asked, setAsked] = useState(false);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const set = (part: string, value: PromptValue) => onChange({ ...values, [part]: value });
  const draw = (part: PromptPart) => {
    const value = values[part.id] ?? null;
    if (part.kind === 'choice') return <Select items={part.items} value={value as string | null} placeholder={words.choose} onChange={next => set(part.id, next)} />;
    if (part.kind === 'choices') return <MultiSelect items={part.items} value={(value as readonly string[] | null) ?? []} onChange={next => set(part.id, next)} />;
    if (part.kind === 'number') {
      return <NumberInput value={value as number | null} min={part.min} max={part.max} unit={part.unit} decimals={0} onChange={(next, problem) => {
        setWrong(new Set([...wrong].filter(one => one !== part.id).concat(problem ? part.id : [])));
        set(part.id, next);
      }} />;
    }
    return <TextInput value={(value as string | null) ?? ''} maxLength={part.kind === 'text' ? part.maxLength : undefined} onChange={next => set(part.id, next)} />;
  };
  const isMissing = (part: PromptPart) => Boolean(part.required) && part.kind !== 'switch' && isEmpty(values[part.id]);
  const ask = () => {
    setAsked(true);
    const first = parts.find(part => isMissing(part) || wrong.has(part.id));
    if (first) document.getElementById(`${id}-${first.id}`)?.focus();
    else onAsk(values);
  };
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- it may stand inside a form, and its look is not that of a fieldset
    <div role="group" aria-label={label} className="lz-ai-guided">
      {parts.map(part =>
        part.kind === 'switch' ? (
          <Switch key={part.id} label={part.label} checked={values[part.id] === true} onChange={next => set(part.id, next)} />
        ) : (
          <Field key={part.id} id={`${id}-${part.id}`} label={part.label} hint={part.hint} required={part.required} error={asked && isMissing(part) ? words.missing : undefined}>{draw(part)}</Field>
        ),
      )}
      <div className="lz-ai-ask"><AiButton variant="main" label={askLabel ?? words.ask} state={state} onStart={ask} onStop={onStop} /></div>
    </div>
  );
}
