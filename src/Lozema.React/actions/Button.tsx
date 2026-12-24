/** @jsxImportSource react */
import type { IconName } from '@lozema/core';
import { useRef, useState, type ComponentProps, type MouseEvent } from 'react';
import { useCount } from '../feedback/marks';
import { Icon } from '../shared/Icon';
import { classes } from '../shared/styles';
import { useTip, type TooltipOptions } from './Tooltip';

export type ButtonVariant = 'main' | 'default' | 'quiet' | 'danger';
type ClickHandler = (event: MouseEvent<HTMLButtonElement>) => unknown;

interface CommonProps extends Omit<ComponentProps<'button'>, 'onClick'> {
  variant?: ButtonVariant | undefined;
  size?: 'md' | 'sm' | undefined;
  /** Work is running: the button stays in place and ignores further clicks. */
  busy?: boolean | undefined;
  /** When it returns a promise, the button is busy until the promise settles, so a double click sends one request. */
  onClick?: ClickHandler | undefined;
}

const isPromise = (value: unknown): value is Promise<unknown> => typeof value === 'object' && value !== null && 'finally' in value;

/* The ref answers at once, before React has drawn the busy state. */
const useBusy = (busy: boolean, onClick: ClickHandler | undefined) => {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const click = (event: MouseEvent<HTMLButtonElement>) => {
    if (busy || running.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const work = onClick?.(event);
    if (!isPromise(work)) return;
    running.current = true;
    setPending(true);
    /* A failure is not swallowed: it reaches the page as an unhandled rejection unless the page catches it. */
    void work.finally(() => {
      running.current = false;
      setPending(false);
    });
  };
  return { isBusy: busy || pending, click };
};

export interface ButtonProps extends CommonProps {
  icon?: IconName | undefined;
  /** Takes the whole width, such as on a phone or in the form for signing in. */
  wide?: boolean | undefined;
  /** Makes it a link that looks like a button: for going to a page, not for doing something. */
  href?: string | undefined;
  /** With `href`: saves the file under this name instead of opening it. */
  download?: string | undefined;
}

export function Button({ variant = 'default', size = 'md', icon, wide = false, href, busy = false, type = 'button', className, onClick, children, ...rest }: ButtonProps) {
  const { isBusy, click } = useBusy(busy, onClick);
  const look = classes('lz-btn', variant !== 'default' && `lz-btn-${variant}`, size === 'sm' && 'lz-btn-sm', wide && 'lz-btn-wide', className);
  /* A link cannot be off. Then it stays a button, which says so. */
  if (href !== undefined && !rest.disabled && !isBusy)
    return (
      <a {...(rest as ComponentProps<'a'>)} href={href} className={look} onClick={onClick as ((event: MouseEvent) => void) | undefined}>
        {icon ? <Icon name={icon} /> : null}
        {children}
      </a>
    );
  return (
    <button {...rest} type={type} className={look} aria-busy={isBusy || undefined} aria-disabled={isBusy || rest['aria-disabled']} onClick={click}>
      {isBusy ? <span className="lz-spin" /> : null}
      {icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
}

export interface IconButtonProps extends Omit<CommonProps, 'children' | 'aria-label'>, Pick<TooltipOptions, 'side'> {
  icon: IconName;
  /** The name of the button. It is also shown as a tooltip. */
  label: string;
  /** Shown beside the button without being asked for, such as the result of the last click. */
  message?: string | undefined;
  /** New things behind the button, such as notices. The number sits inside the button and is part of its name. */
  count?: number | undefined;
}

export function IconButton({ icon, label, side, message, count, variant = 'quiet', className, onClick, ...rest }: IconButtonProps) {
  const counted = useCount(count);
  const { control, tip } = useTip(label, { side, message });
  const { onPointerEnter, onPointerLeave, onFocus, onBlur } = rest;
  return (
    <>
      <Button
        {...rest}
        variant={variant}
        icon={icon}
        className={classes('lz-btn-icon', counted && 'lz-btn-counted', className)}
        aria-label={counted ? undefined : label}
        onPointerEnter={event => {
          onPointerEnter?.(event);
          control.onPointerEnter(event);
        }}
        onPointerLeave={event => {
          onPointerLeave?.(event);
          control.onPointerLeave();
        }}
        onFocus={event => {
          onFocus?.(event);
          control.onFocus(event);
        }}
        onBlur={event => {
          onBlur?.(event);
          control.onBlur();
        }}
        onClick={event => {
          control.onClick(event);
          return onClick?.(event);
        }}
      >
        {counted ? (
          <span className="lz-sr">
            {label} ({counted.text})
          </span>
        ) : null}
        {counted?.mark}
      </Button>
      {tip}
    </>
  );
}

export interface ToggleButtonProps extends Omit<CommonProps, 'onClick' | 'onChange' | 'busy' | 'children' | 'aria-label' | 'aria-pressed'> {
  /** Says what is turned on. It stays the same in both states. */
  label: string;
  icon?: IconName | undefined;
  /** Shows only the icon; the label becomes the name and the tooltip. */
  iconOnly?: boolean | undefined;
  pressed: boolean;
  onChange: (pressed: boolean) => void;
}

export function ToggleButton({ label, icon, iconOnly, pressed, onChange, ...rest }: ToggleButtonProps) {
  const shared = { ...rest, 'aria-pressed': pressed, onClick: () => onChange(!pressed) };
  return iconOnly && icon ? (
    <IconButton {...shared} icon={icon} label={label} />
  ) : (
    <Button {...shared} icon={icon}>
      {label}
    </Button>
  );
}
