/** @jsxImportSource react */
import { addDays, addMonths, daysBetween, formatCount, formatHijri, formatNumber, type CountForms } from '@lozema/core';
import { useId, useRef, useState, type AriaAttributes } from 'react';
import { IconButton } from '../actions/Button';
import { MenuButton } from '../actions/Menu';
import { useFieldLink, useOwnError, useOwnHint } from '../fields/Field';
import { TextInput } from '../fields/TextInput';
import { useDateSettings, useReader, useTexts } from '../shared/reader';
import type { CalendarProps } from './Calendar';
import { CalendarPanel } from './CalendarPanel';
import { dayProblem, explainDate, useDateText, useToday, type DateProblem, type DayLimits } from './useDates';

export interface DateBoxProps extends DayLimits, AriaAttributes {
  id?: string | undefined;
  typed: ReturnType<typeof useDateText>;
  value: string | null;
  disabled?: boolean | undefined;
  range?: CalendarProps['range'];
}

/** The field with its calendar, without an error of its own. A range and a moment are built from it. */
export function DateBox({ typed, value, disabled, range, min, max, closed, ...input }: DateBoxProps) {
  const texts = useTexts();
  const id = useId();
  const button = useRef<HTMLSpanElement>(null);
  /* The calendar lines up with the whole field. */
  const box = useRef<HTMLElement>(null);
  const [isOpen, setOpen] = useState(false);
  const close = (giveBack: boolean) => {
    setOpen(false);
    if (giveBack) button.current?.querySelector('button')?.focus();
  };
  return (
    <>
      <TextInput
        {...input}
        dir="ltr"
        className="lz-num"
        inputMode="numeric"
        autoComplete="off"
        placeholder={texts.datePattern}
        disabled={disabled}
        value={typed.text}
        onChange={typed.type}
        onBlur={typed.leave}
        end={
          <span ref={button} className="lz-combo-end">
            <IconButton icon="calendar" label={texts.openCalendar} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} disabled={disabled}
              onClick={() => {
                box.current = button.current?.closest<HTMLElement>('.lz-box') ?? button.current;
                setOpen(!isOpen);
              }}
            />
          </span>
        }
      />
      {isOpen ? (
        <CalendarPanel
          id={id}
          anchor={box}
          value={value}
          range={range}
          min={min}
          max={max}
          closed={closed}
          onClose={close}
          onChange={date => {
            typed.set(date);
            close(true);
          }}
        />
      ) : null}
    </>
  );
}

export interface DatePickerProps extends DayLimits, AriaAttributes {
  id?: string | undefined;
  /** As `2026-12-22`, in every language. */
  value: string | null;
  /** `value` is `null` when the field is empty or does not hold a date. Do not save while there is a `problem`. */
  onChange: (value: string | null, problem: DateProblem | null) => void;
  disabled?: boolean | undefined;
}

/** A date, typed or chosen. */
export function DatePicker({ value, onChange, disabled, min, max, closed, ...aria }: DatePickerProps) {
  const reader = useReader();
  const texts = useTexts();
  const { hijri } = useDateSettings();
  const limits = { min, max, closed };
  const typed = useDateText(value, limits, onChange);
  /* A date field reads dates only, so there is no other problem. */
  useOwnError(explainDate(typed.problem as 'notDate' | 'outside' | 'closed' | null, limits, texts, reader, [value]));
  useOwnHint(hijri && value ? texts.hijri.replace('#', formatHijri(value, reader)) : null);
  return <DateBox {...aria} typed={typed} value={value} disabled={disabled} {...limits} />;
}

export interface DateRange {
  from: string | null;
  to: string | null;
}
export interface DatePreset {
  text: string;
  range: { from: string; to: string };
}
export interface DateRangePickerProps extends DayLimits {
  value: DateRange;
  onChange: (value: DateRange, problem: DateProblem | null) => void;
  /** The most days, both ends included. */
  maxDays?: number | undefined;
  /** Ready periods. Without it: today, the last 7 and 30 days, and this month. `[]` shows none. */
  presets?: readonly DatePreset[] | undefined;
  disabled?: boolean | undefined;
}

/* Counted words need every plural form, so they are not among the replaceable texts. */
const LAST_DAYS: CountForms = {
  ar: { zero: 'آخر # يوم', one: 'آخر يوم', two: 'آخر يومين', few: 'آخر # أيام', many: 'آخر # يومًا', other: 'آخر # يوم' },
  en: { one: 'Last day', other: 'Last # days' },
};

const problemOf = ({ from, to }: DateRange, limits: DayLimits, maxDays = Infinity): DateProblem | null => {
  const wrong = dayProblem(from, limits) ?? dayProblem(to, limits);
  if (wrong) return wrong;
  if (!from || !to) return from || to ? 'incomplete' : null;
  if (to < from) return 'endFirst';
  return daysBetween(from, to) + 1 > maxDays ? 'tooLong' : null;
};

/** Two dates. Put it in a `Field` with `group`, which gives it its name. */
export function DateRangePicker({ value, onChange, maxDays, presets, disabled, ...limits }: DateRangePickerProps) {
  const reader = useReader();
  const texts = useTexts();
  const today = useToday();
  const id = useId();
  const { aria } = useFieldLink();
  const [hasLeft, setLeft] = useState(false);
  const change = (next: DateRange, problem: DateProblem | null) => onChange(next, problem ?? problemOf(next, limits, maxDays));
  const from = useDateText(value.from, limits, (date, problem) => change({ ...value, from: date }, problem));
  const to = useDateText(value.to, limits, (date, problem) => change({ ...value, to: date }, problem));
  const typing = from.problem ?? to.problem;
  const whole = from.isWrong || to.isWrong ? null : problemOf(value, limits, maxDays);
  const problem = typing ?? (hasLeft ? whole : null);
  useOwnError(problem === 'tooLong' ? texts.rangeTooLong.replace('#', formatNumber(maxDays ?? 0, reader)) : problem === 'incomplete' ? texts.rangeIncomplete : problem === 'notTime' ? null : explainDate(problem, limits, texts, reader, [value.from, value.to]));

  const last = (days: number): DatePreset => ({ text: formatCount(days, LAST_DAYS, reader), range: { from: addDays(today, 1 - days), to: today } });
  const month = `${today.slice(0, 8)}01`;
  const ready = presets ?? [{ text: texts.today, range: { from: today, to: today } }, last(7), last(30), { text: texts.thisMonth, range: { from: month, to: addDays(addMonths(month, 1), -1) } }];
  const fitting = ready.filter(preset => !problemOf(preset.range, limits, maxDays));
  const box = (name: 'from' | 'to', typed: typeof from) => (
    <div className="lz-pair-item">
      <label className="lz-field-hint" htmlFor={`${id}-${name}`}>
        {name === 'from' ? texts.rangeFrom : texts.rangeTo}
      </label>
      <DateBox id={`${id}-${name}`} aria-invalid={typed.problem !== null || (typing === null && problem !== null) || aria['aria-invalid']} typed={typed} value={value[name]} range={value} disabled={disabled} {...limits} />
    </div>
  );
  return (
    <>
      <div
        className="lz-pair"
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setLeft(true);
        }}
      >
        {box('from', from)}
        {box('to', to)}
      </div>
      {fitting.length ? (
        <span>
          <MenuButton
            size="sm"
            icon="calendar"
            label={texts.periods}
            disabled={disabled}
            items={fitting.map(({ text, range }) => ({
              text,
              choice: 'one' as const,
              checked: range.from === value.from && range.to === value.to,
              onSelect: () => {
                from.reset();
                to.reset();
                onChange(range, null);
              },
            }))}
          />
        </span>
      ) : null}
    </>
  );
}
