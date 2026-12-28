/** @jsxImportSource react */
import { formatNumber, type AnyIcon } from '@lozema/core';
import { PopoverButton, useReader, type PopoverButtonProps, type Tone } from '../index';

export interface FigureTagProps {
  /** What is counted: "Late orders". It is also the title of the panel. */
  label: string;
  /** A number, or a text that is already written, such as an amount. */
  value: number | string;
  tone?: Tone | undefined;
  icon?: AnyIcon | undefined;
  /** What stands behind the figure. As a function it gets `close`. */
  children: PopoverButtonProps['children'];
}

/** A figure in a badge that opens its details. It is a button and looks like one, unlike `Badge`. */
export function FigureTag({ label, value, tone = 'neutral', icon, children }: FigureTagProps) {
  const reader = useReader();
  return (
    <span className="lz-figure-tag" data-tone={tone}>
      <PopoverButton size="sm" icon={icon} label={`${label}: \u2068${typeof value === 'number' ? formatNumber(value, reader) : value}\u2069`} heading={label}>{children}</PopoverButton>
    </span>
  );
}
