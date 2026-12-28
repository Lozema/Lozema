/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { useCallback, useState, type ReactNode } from 'react';
import { Icon, PopoverButton, TextInput, useOwnError, useOwnHint, useReader } from '../index';
import { readColor, textOn } from './color';
import { useWords } from './words';

export interface ColorPreset {
  /** As `#138296`. */
  value: string;
  /** A color needs a name, for people who do not see it. */
  text: string;
}
/** What `anyColor` from `@lozema/react/color-picker` gives. The field knows the picker only by this, so it loads nothing of it. */
export interface AnyColor {
  read: (typed: string) => string | null;
  show: (value: string | null) => string | null;
  panel: (value: string | null, presets: readonly ColorPreset[], onChange: (value: string) => void) => ReactNode;
}
export interface ColorInputProps {
  /** As `#138296`. With `picker` it can also be a faded color or one of the theme. */
  value: string | null;
  /** Do not save while it is not `valid`. */
  onChange: (value: string | null, valid: boolean) => void;
  presets?: readonly ColorPreset[] | undefined;
  /** Any color, not only a ready one: `anyColor()` from `@lozema/react/color-picker`, which also takes what the panel offers, such as `canFade` or `tokens`. */
  picker?: AnyColor | undefined;
  disabled?: boolean | undefined;
}

/* The color is a value of the person, not of the design, so it is handed to the style sheet. */
function Swatch({ color }: { color: string | null }) {
  const paint = useCallback((element: HTMLSpanElement | null) => element?.style.setProperty('--lz-swatch', color ?? 'transparent'), [color]);
  return <span ref={paint} className="lz-swatch" aria-hidden="true" />;
}

/** A color as its number, or one of the ready ones. The hint says which text can be read on it. */
export function ColorInput({ value, onChange, presets = [], picker, disabled }: ColorInputProps) {
  const words = useWords();
  const reader = useReader();
  const [draft, setDraft] = useState<string | null>(null);
  const [hasLeft, setLeft] = useState(false);
  const read = picker?.read ?? readColor;
  const text = draft ?? picker?.show(value) ?? value ?? '';
  const isWrong = text.trim() !== '' && read(text) === null;
  useOwnError(hasLeft && isWrong ? words.notColor : null);
  const best = value && readColor(value) ? textOn(value) : null;
  /* Rounded down: 4.49 is not enough where 4.5 is needed. */
  useOwnHint(best ? words[best.white ? 'onWhite' : 'onBlack'].replace('#', formatNumber(Math.floor(best.contrast * 10) / 10, reader)) : null);
  return (
    <TextInput
      dir="ltr"
      className="lz-num"
      autoComplete="off"
      spellCheck={false}
      disabled={disabled}
      value={text}
      start={<span className="lz-swatch-start"><Swatch color={value} /></span>}
      end={picker || presets.length ? (
        <span className="lz-combo-end">
          <PopoverButton iconOnly variant="quiet" icon="palette" label={words.colors} disabled={disabled}>
            {close => (picker ? picker.panel(value, presets, next => {
              setDraft(null);
              onChange(next, true);
            }) : (
              <ul className="lz-swatches">
                {presets.map(preset => (
                  <li key={preset.value}>
                    <button type="button" className="lz-item" aria-pressed={preset.value === value} onClick={() => {
                      setDraft(null);
                      onChange(preset.value, true);
                      close();
                    }}>
                      <Swatch color={preset.value} />
                      <span>{preset.text}</span>
                      {preset.value === value ? <Icon name="check" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </PopoverButton>
        </span>
      ) : undefined}
      onChange={typed => {
        const color = read(typed);
        setDraft(typed);
        if (color) setLeft(false);
        onChange(color, color !== null || typed.trim() === '');
      }}
      onBlur={() => {
        setLeft(true);
        if (!isWrong) setDraft(null);
      }}
    />
  );
}
