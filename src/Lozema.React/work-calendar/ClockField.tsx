/** @jsxImportSource react */
import { fromMoment } from '@lozema/core';
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, TextInput, useDateSettings, useOwnError, useReader } from '../index';
import { addSeconds, readClock, writeClock } from './clock';
import { useWords } from './words';

export interface ClockInputProps {
  /** As `22:30`, and with `seconds` as `22:30:05`, whatever is shown. */
  value: string | null;
  /** Do not save while it is not `valid`. */
  onChange: (value: string | null, valid: boolean) => void;
  /** To the second, such as for the log of a machine. */
  seconds?: boolean | undefined;
  /** A button puts in the present time, in the zone of the settings. */
  canNow?: boolean | undefined;
  min?: string | undefined;
  max?: string | undefined;
  disabled?: boolean | undefined;
}

/** A time that is typed, to the minute or the second, with a button for the present one. For a list of times use `TimePicker`. */
export function ClockInput({ value, onChange, seconds = false, canNow = false, min, max, disabled }: ClockInputProps) {
  const words = useWords();
  const reader = useReader();
  const { hour12 = false, now, timeZone } = useDateSettings();
  const [draft, setDraft] = useState<string | null>(null);
  const [hasLeft, setLeft] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  /* The same part stays marked after a key has changed it. */
  const part = useRef<number | null>(null);
  const show = (time: string) => writeClock(`${time}:00`.slice(0, 8), reader, hour12, seconds);
  const store = (time: string) => (seconds ? time : time.slice(0, 5));
  const text = draft ?? (value ? show(value) : '');
  const isOutside = (time: string) => (min !== undefined && time < min) || (max !== undefined && time > max);
  const typed = text.trim() ? readClock(text) : null;
  const problem = !text.trim() ? null : !typed ? 'notTime' : isOutside(store(typed)) ? 'between' : null;
  useOwnError(hasLeft && problem ? (problem === 'notTime' ? words.notTime.replace('#', show('10:30')) : words.between.replace('#', show(min ?? '00:00')).replace('#', show(max ?? '23:59:59'))) : null);

  const put = (time: string) => {
    setDraft(null);
    onChange(store(time), !isOutside(store(time)));
  };
  useLayoutEffect(() => {
    const input = box.current?.querySelector('input');
    if (part.current === null || !input) return;
    const all = [...input.value.matchAll(/[\d٠-٩]+/g)][part.current];
    part.current = null;
    if (all) input.setSelectionRange(all.index, all.index + all[0].length);
  });
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const { value: shown, selectionStart } = event.currentTarget;
    const at = typed ? Math.min((shown.slice(0, selectionStart ?? 0).match(/[:.]/g) ?? []).length, seconds ? 2 : 1) : 0;
    part.current = at;
    put(typed ? addSeconds(typed, (event.key === 'ArrowUp' ? 1 : -1) * [3600, 60, 1][at]!) : '08:00:00');
  };
  const takeNow = () => {
    const moment = now ?? new Date().toISOString();
    setLeft(false);
    /* The clocks of all zones show the same seconds. */
    put(`${fromMoment(moment, timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone).time}:${new Date(moment).toISOString().slice(17, 19)}`);
  };
  return (
    <div ref={box} className="lz-clock">
      <TextInput
        dir={hour12 ? 'auto' : 'ltr'} className="lz-num" autoComplete="off" disabled={disabled} placeholder={show('10:30')} value={text} onKeyDown={onKeyDown}
        onChange={next => {
          const time = next.trim() ? readClock(next) : null;
          setDraft(next);
          if (time) setLeft(false);
          onChange(time && store(time), next.trim() === '' || (time !== null && !isOutside(store(time))));
        }}
        onBlur={() => {
          setLeft(true);
          if (problem !== 'notTime') setDraft(null);
        }}
      />
      {canNow ? <Button icon="clock" disabled={disabled} onClick={takeNow}>{words.now}</Button> : null}
    </div>
  );
}
