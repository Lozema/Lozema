/** @jsxImportSource react */
import { formatNumber, isRtl } from '@lozema/core';
import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { Field, Icon, moveByArrow, SegmentedControl, TextInput, useReader } from '../index';
import { contrastBetween, hsvOf, parseColor, rgbOfHsv, writeColor, type ColorNotation, type Hsv, type Rgba } from './convert';
import type { AnyColor } from '../advanced-forms/ColorInput';
import { useWords } from './words';

export interface ColorToken {
  /** The name of the variable without its beginning: `accent` for `--lozema-accent`. */
  name: string;
  text: string;
}
export interface ColorPickerProps {
  /** `#138296`, with `canFade` also `#13829680`, or a color of the theme as `var(--lozema-accent)`. */
  value: string | null;
  /** Comes with each move. It gives the value in the same form, ready for CSS. */
  onChange: (value: string) => void;
  /** The person has settled on a color, after a move or after typing. Put it into `recent` here, and save it if the page keeps such a list. */
  onCommit?: ((value: string) => void) | undefined;
  /** Offers the opacity. */
  canFade?: boolean | undefined;
  /** Ready colors, each with a name. */
  presets?: readonly { value: string; text: string }[] | undefined;
  /** The colors chosen before, the newest first. The first ten show. */
  recent?: readonly string[] | undefined;
  /** Colors of the theme to choose from. The value then names the color, so it changes with the theme. */
  tokens?: readonly ColorToken[] | undefined;
  /** Shows how well the color is read on this background: a color or one of the theme, and its name in a sentence. */
  against?: { value: string; text: string } | undefined;
}

const START: Rgba = { r: 0, g: 0, b: 0, a: 1 };
const MOST_RECENT = 10;
const NOTATIONS = [{ value: 'hex', text: 'HEX' }, { value: 'rgb', text: 'RGB' }, { value: 'hsl', text: 'HSL' }] as const;

/* The theme can change while the picker is open, by a button of the page or by the device. */
const watchTheme = (listener: () => void) => {
  const watcher = new MutationObserver(listener);
  watcher.observe(document.documentElement, { attributes: true });
  const dark = matchMedia('(prefers-color-scheme: dark)');
  dark.addEventListener('change', listener);
  return () => {
    watcher.disconnect();
    dark.removeEventListener('change', listener);
  };
};
/** A color of the theme as the browser shows it now, any other one as it is. */
const useShown = (value: string | null): Rgba | null => {
  const name = /^var\((--[\w-]+)\)$/.exec(value ?? '')?.[1];
  const shown = useSyncExternalStore(watchTheme, () => (name ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : ''), () => '');
  return parseColor(name ? shown : value ?? '');
};

/* The colors are values of the person, not of the design, so they are handed to the style sheet. */
const usePaint = <Element extends HTMLElement>(name: string, color: string) => useCallback((element: Element | null) => element?.style.setProperty(name, color), [name, color]);

function Swatch({ color }: { color: string }) {
  return <span ref={usePaint('--lz-swatch', color)} className="lz-color-swatch" aria-hidden="true" />;
}

interface LineProps {
  label: string;
  value: number;
  most: number;
  unit: string;
  /** What the line looks like, from its start to its end. */
  colors: string;
  onChange: (value: number) => void;
}
function Line({ label, value, most, unit, colors, onChange }: LineProps) {
  const reader = useReader();
  const said = `${formatNumber(Math.round(value), reader)}${unit}`;
  return (
    <label className="lz-color-line">
      <span>{label}</span>
      <input type="range" min={0} max={most} value={Math.round(value)} aria-valuetext={said} ref={usePaint('--lz-line', colors)} onKeyDown={moveByArrow} onChange={event => onChange(Number(event.target.value))} />
      <bdi className="lz-num" aria-hidden="true">{said}</bdi>
    </label>
  );
}

function Choices({ title, items, value, onChoose }: { title: string; items: readonly { value: string; text: string }[]; value: string | null; onChoose: (value: string) => void }) {
  return items.length ? (
    <fieldset aria-label={title} className="lz-color-choices">
      <span aria-hidden="true">{title}</span>
      <div>
        {items.map(one => (
          <button key={one.value} type="button" aria-label={one.text} title={one.text} aria-pressed={one.value === value} onClick={() => onChoose(one.value)}>
            <Swatch color={one.value} />
            {one.value === value ? <Icon name="check" /> : null}
          </button>
        ))}
      </div>
    </fieldset>
  ) : null;
}

/** Any color: a field and lines for the pointer and the keyboard, its value as HEX, RGB or HSL, ready colors, and how well it can be read. */
export function ColorPicker({ value, onChange, onCommit, canFade = false, presets = [], recent = [], tokens = [], against }: ColorPickerProps) {
  const words = useWords();
  const reader = useReader();
  const [notation, setNotation] = useState<ColorNotation>('hex');
  const [typed, setTyped] = useState<string | null>(null);
  const [hasLeft, setLeft] = useState(false);
  /* Hue and saturation that a gray or black would lose. They belong to the value that was sent with them. */
  const [kept, setKept] = useState<{ hsv: Hsv; sent: string } | null>(null);
  const waiting = useRef<string | null>(null);
  const shown = useShown(value);
  const ground = useShown(against?.value ?? null);
  const color = shown ?? START;
  const hsv = kept && kept.sent === value ? kept.hsv : hsvOf(color, kept?.hsv);
  const isMirrored = reader.language === 'ar';

  const send = (next: string) => {
    waiting.current = next;
    onChange(next);
  };
  const put = (change: Partial<Hsv>, a = color.a) => {
    const next = { ...hsv, ...change };
    const text = writeColor({ ...rgbOfHsv(next), a: canFade ? a : 1 });
    setKept({ hsv: next, sent: text });
    setTyped(null);
    send(text);
  };
  const settle = useEffectEvent(() => {
    if (waiting.current === null) return;
    const done = waiting.current;
    waiting.current = null;
    onCommit?.(done);
  });
  /* Closed with Escape while a line still has the focus. */
  useEffect(() => () => settle(), []);
  const choose = (next: string) => {
    setTyped(null);
    setKept(null);
    send(next);
    settle();
  };

  const isDown = useRef(false);
  const point = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) => {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const across = Math.min(1, Math.max(0, (clientX - left) / width));
    put({ s: (isRtl(currentTarget) ? 1 - across : across) * 100, v: (1 - Math.min(1, Math.max(0, (clientY - top) / height))) * 100 });
  };

  const solid = (one: Hsv) => writeColor({ ...rgbOfHsv(one), a: 1 });
  /* The lines and the field begin where reading begins. */
  const along = isMirrored ? 'to left' : 'to right';
  const line = (...colors: string[]) => `linear-gradient(${along}, ${colors.join(', ')})`;
  const paint = useCallback((element: HTMLSpanElement | null) => { element?.style.setProperty('--lz-ink', value ?? 'transparent'); element?.style.setProperty('--lz-ground', against?.value ?? 'transparent'); }, [value, against?.value]);
  const isWrong = typed !== null && typed.trim() !== '' && parseColor(typed) === null;
  const contrast = shown && ground ? contrastBetween(shown, ground) : null;
  const named = tokens.map(({ name, text }) => ({ value: `var(--lozema-${name})`, text }));

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- it only hears that a move has ended
    <fieldset aria-label={words.panel} className="lz-color" onPointerUp={settle} onBlur={settle}>
      {/* The two lines below it do the same with the keyboard. */}
      <div
        className="lz-color-field" aria-hidden="true"
        style={{ '--lz-area': `linear-gradient(to top, #000, #0000), ${line('#fff', solid({ h: hsv.h, s: 100, v: 100 }))}`, '--lz-x': `${hsv.s}%`, '--lz-y': `${100 - hsv.v}%`, '--lz-swatch': solid(hsv) }}
        onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); isDown.current = true; point(event); }}
        onPointerMove={event => { if (isDown.current) point(event); }}
        onPointerUp={() => { isDown.current = false; }}
        onPointerCancel={() => { isDown.current = false; }}
      ><span /></div>
      <Line label={words.hue} value={hsv.h} most={359} unit="°" colors={line('#f00', '#ff0', '#0f0', '#0ff', '#00f', '#f0f', '#f00')} onChange={h => put({ h })} />
      <Line label={words.saturation} value={hsv.s} most={100} unit="%" colors={line(solid({ ...hsv, s: 0 }), solid({ ...hsv, s: 100 }))} onChange={s => put({ s })} />
      <Line label={words.brightness} value={hsv.v} most={100} unit="%" colors={line('#000', solid({ ...hsv, v: 100 }))} onChange={v => put({ v })} />
      {canFade ? <Line label={words.opacity} value={color.a * 100} most={100} unit="%" colors={line(`${solid(hsv)}00`, solid(hsv))} onChange={a => put({}, a / 100)} /> : null}
      <SegmentedControl label={words.notation} items={NOTATIONS} value={notation} onChange={next => { setNotation(next); setTyped(null); }} />
      <Field label={words.value} error={hasLeft && isWrong ? words.notColor : undefined}>
        <TextInput
          dir="ltr" className="lz-num" autoComplete="off" spellCheck={false}
          value={typed ?? (shown ? writeColor(shown, notation) : '')}
          onChange={text => {
            setTyped(text);
            const read = parseColor(text);
            if (!read) return;
            setLeft(false);
            const next = canFade ? read : { ...read, a: 1 };
            setKept({ hsv: hsvOf(next, hsv), sent: writeColor(next) });
            send(writeColor(next));
          }}
          onBlur={() => { setLeft(true); if (!isWrong) setTyped(null); }}
        />
      </Field>
      {against && contrast !== null ? (
        <p className="lz-color-contrast">
          <span ref={paint} className="lz-color-sample" data-text={words.sample} aria-hidden="true" />
          {/* Rounded down: 4.49 is not enough where 4.5 is needed. */}
          <span>{words.contrast.replace('#', () => against.text)} <bdi className="lz-num">{formatNumber(Math.floor(contrast * 10) / 10, reader)}:1</bdi>. {words[contrast >= 7 ? 'all' : contrast >= 4.5 ? 'text' : contrast >= 3 ? 'large' : 'none']}</span>
        </p>
      ) : null}
      <Choices title={words.tokens} items={named} value={value} onChoose={choose} />
      <Choices title={words.presets} items={presets} value={value} onChoose={choose} />
      <Choices title={words.recent} items={recent.slice(0, MOST_RECENT).map(one => ({ value: one, text: named.find(token => token.value === one)?.text ?? one }))} value={value} onChoose={choose} />
    </fieldset>
  );
}

/** The panel for the `picker` of `ColorInput`: the field then takes any color in each notation, and shows a color of the theme by its name. */
export const anyColor = (settings: Omit<ColorPickerProps, 'value' | 'onChange' | 'presets'> = {}): AnyColor => {
  const valueOf = ({ name }: ColorToken) => `var(--lozema-${name})`;
  return {
    read: typed => {
      const token = settings.tokens?.find(one => typed === one.text || typed === valueOf(one));
      if (token) return valueOf(token);
      const color = parseColor(typed);
      return color && writeColor(settings.canFade ? color : { ...color, a: 1 });
    },
    show: value => settings.tokens?.find(one => value === valueOf(one))?.text ?? value,
    panel: (value, presets, onChange) => <ColorPicker {...settings} value={value} presets={presets} onChange={onChange} />,
  };
};
