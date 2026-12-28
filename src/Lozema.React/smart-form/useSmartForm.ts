import { useId, useState } from 'react';
import { formProblems, type FormProblem, type FormValues } from '../description/checks';
import type { DescribedData } from '../description/types';
import { useReader, useTexts, type FormError } from '../index';
import type { SmartFormProps } from './SmartForm';
import { explain } from './words';

/** Errors of the server by the names of the fields. An error of the whole form stands under an empty name. */
export type ServerErrors = Readonly<Record<string, string>>;
export interface SmartFormState {
  values: FormValues;
  /** Something is not saved yet. For `SaveBar` and `useLeaveGuard`. */
  dirty: boolean;
  /** All errors in the order of the form, for `ErrorSummary`. They appear after the first `check`. */
  errors: readonly FormError[];
  /** The names of the fields that cannot be saved as they are, whether the page shows it already or not. */
  wrong: readonly string[];
  /** How often `check` found something, for `ErrorSummary`. */
  attempt: number;
  /** Call it before saving. With `false` the errors show, and nothing should be sent. */
  check: () => boolean;
  /** What the server refused. An error goes when its field changes. */
  refuse: (errors: ServerErrors) => void;
  /** After saving, or to go back: these values are now the saved ones. Without values, the last saved ones. */
  reset: (values?: FormValues) => void;
  /** The saved record is another one now, by this save or by somebody else. What this person changed since `from` stays, and all the rest becomes `saved`. Without `from`, since the last saved values. */
  rebase: (saved: FormValues, from?: FormValues) => void;
  /** For `SmartForm`. */
  props: Pick<SmartFormProps, 'id' | 'description' | 'values' | 'errors' | 'isNew' | 'edition' | 'onChange'>;
}

export interface SmartFormOptions {
  /** A field has the id `id-name`, for a page that leads to its fields by an address of its own. */
  id?: string | undefined;
  /** The record is not there yet. Some fields can be given only then, and others only later. */
  isNew?: boolean | undefined;
}

/** Only what differs, so that a save sends nothing else. An empty text and no value are the same. */
export const changedValues = (before: FormValues, now: FormValues): Record<string, unknown> =>
  Object.fromEntries(Object.entries(now).filter(([name, value]) => (value === '' ? null : value ?? null) !== (before[name] === '' ? null : before[name] ?? null)));

/** Keeps the values of a `SmartForm`, finds what cannot be saved, and joins it with what the server refuses. */
export function useSmartForm(description: DescribedData, saved: FormValues, { isNew = false, id: given }: SmartFormOptions = {}): SmartFormState {
  const own = useId();
  const id = given ?? own;
  const reader = useReader();
  const texts = useTexts();
  const [start, setStart] = useState(saved);
  const [values, setValues] = useState(saved);
  /* What was typed and is no value, such as "12x" in a number. Its value is empty, so the checks cannot see it. */
  const [typed, setTyped] = useState<ReadonlySet<string>>(new Set());
  const [refused, setRefused] = useState<ServerErrors>({});
  const [edition, setEdition] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [isShown, setShown] = useState(false);

  const found = new Map<string, FormProblem>(formProblems(description, values, isNew).map(one => [one.name, one]));
  for (const { name, kind } of description.fields) if (typed.has(name)) found.set(name, { name, kind: kind === 'number' ? 'notNumber' : 'notDate', limit: null });
  const errors: Record<string, string> = {};
  const list: FormError[] = refused[''] ? [{ message: refused[''] }] : [];
  for (const { name, label, patternHint } of description.fields) {
    const problem = found.get(name);
    const value = values[name];
    const text = problem && (isShown || problem.kind === 'tooLong') ? (problem.kind === 'notPattern' && patternHint) || explain(problem, typeof value === 'string' ? value.length : 0, texts, reader) : refused[name];
    if (!text) continue;
    errors[name] = text;
    if (isShown || refused[name]) list.push({ fieldId: `${id}-${name}`, message: `${label}: ${text}` });
  }

  return {
    values,
    dirty: typed.size > 0 || Object.keys(changedValues(start, values)).length > 0,
    errors: list,
    wrong: description.fields.flatMap(({ name }) => (found.has(name) ? [name] : [])),
    attempt,
    check: () => {
      setShown(true);
      if (found.size) setAttempt(attempt + 1);
      return found.size === 0;
    },
    refuse: next => { setRefused(next); setAttempt(attempt + 1); },
    reset: (next = start) => {
      setStart(next);
      setValues(next);
      setTyped(new Set());
      if (typed.size) setEdition(edition + 1);
      setRefused({});
      setShown(false);
    },
    rebase: (next, from = start) => {
      setStart(next);
      setValues(now => ({ ...next, ...changedValues(from, now) }));
      setRefused({});
      setShown(false);
    },
    props: {
      id, description, values, errors, isNew, edition,
      onChange: (name, value, isWrong) => {
        setValues(before => ({ ...before, [name]: value }));
        setTyped(before => { const next = new Set(before); if (isWrong) next.add(name); else next.delete(name); return next; });
        setRefused(({ [name]: _gone, ...others }) => others);
      },
    },
  };
}
