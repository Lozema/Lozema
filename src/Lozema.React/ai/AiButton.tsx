/** @jsxImportSource react */
import type { AnyIcon } from '@lozema/core';
import { useLayoutEffect, useRef } from 'react';
import { Button, IconButton, MenuButton, SplitButton, type ButtonProps, type MenuEntry } from '../index';
import { isRunning, type AiState } from './answers';
import { AI, STOP, useWords } from './words';

export interface AiButtonProps extends Pick<ButtonProps, 'variant' | 'size' | 'disabled' | 'aria-disabled'> {
  /** What it makes, such as "Write a description". */
  label: string;
  state?: AiState | undefined;
  /** With `items` it is the main part of a split button. Without `onStart` the whole button opens the menu. */
  onStart?: (() => void) | undefined;
  onStop: () => void;
  /** Other ways to ask, in a menu. */
  items?: readonly MenuEntry[] | undefined;
  icon?: AnyIcon | undefined;
  /** Shows only the icon; the label becomes the name and the tooltip. */
  iconOnly?: boolean | undefined;
}

/** Starts an answer, and stops it while it is written. The focus stays on it when it changes. */
export function AiButton({ label, state = 'idle', onStart, onStop, items, icon = AI, iconOnly = false, ...look }: AiButtonProps) {
  const words = useWords();
  const place = useRef<HTMLSpanElement>(null);
  const hadFocus = useRef(false);
  const running = isRunning(state);
  /* A menu and a plain button are two elements. The browser drops the focus when one leaves, so the other takes it. */
  useLayoutEffect(() => {
    if (hadFocus.current && document.activeElement === document.body) place.current?.querySelector('button')?.focus({ preventScroll: true });
  });
  const stop = `${words.stop}: ${label}`;
  const one = { ...look, icon: running ? STOP : icon, onClick: running ? onStop : onStart, 'aria-disabled': running ? undefined : look['aria-disabled'] };
  return (
    <span
      ref={place}
      className="lz-ai-button"
      onFocus={() => {
        hadFocus.current = true;
      }}
      onBlur={event => {
        /* Without a next element the focus went nowhere: the button itself may have left. */
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) hadFocus.current = false;
      }}
    >
      {items && !running ? (
        onStart ? <SplitButton {...look} label={label} icon={icon} items={items} onClick={() => onStart()} /> : <MenuButton {...look} label={label} icon={icon} iconOnly={iconOnly} items={items} />
      ) : iconOnly ? (
        <IconButton {...one} label={running ? stop : label} />
      ) : (
        <Button {...one} aria-label={running ? stop : undefined}>{running ? words.stop : label}</Button>
      )}
    </span>
  );
}
