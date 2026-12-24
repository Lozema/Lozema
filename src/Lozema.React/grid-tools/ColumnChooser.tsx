/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { useId, useRef, type KeyboardEvent } from 'react';
import { announce, Button, Checkbox, IconButton, PopoverButton, ToggleButton, useReader } from '../index';
import { usePanelWords } from './panelWords';
import { fill } from './words';

export interface ChooserColumn {
  id: string;
  title: string;
  isShown: boolean;
  /** It stays in sight at the start while the others scroll. */
  isPinned?: boolean | undefined;
  /** Always shown, such as the name of the record. */
  isFixed?: boolean | undefined;
}
export interface ColumnChooserProps<Column extends ChooserColumn = ChooserColumn> {
  /** In their order on the page, with the hidden ones. */
  columns: readonly Column[];
  /** Called with all columns after every change. The list follows at once. */
  onChange: (columns: Column[]) => void;
  /** Goes back to the look that the list had at first. */
  onUsual: () => void;
  /** Makes a column one step wider or narrower and returns its new width in pixels. Without it, the width is not offered. */
  onWidth?: ((id: string, step: -1 | 1) => number) | undefined;
  /** `false` when the list cannot hold a column in place. */
  canPin?: boolean | undefined;
  iconOnly?: boolean | undefined;
}

/** Which columns a list shows, in what order, how wide, and which ones stay in sight. All that the mouse does in the headers, for everybody. */
export function ColumnChooser<Column extends ChooserColumn>({ iconOnly, ...rest }: ColumnChooserProps<Column>) {
  const words = usePanelWords();
  return <PopoverButton icon="columns" iconOnly={iconOnly} label={words.columns}><Columns {...rest} /></PopoverButton>;
}

/* What is pinned stands before the rest, here as in the list. */
const inOrder = <Column extends ChooserColumn>(columns: readonly Column[]) => [...columns.filter(one => one.isPinned), ...columns.filter(one => !one.isPinned)];

function Columns<Column extends ChooserColumn>({ columns: given, onChange, onUsual, onWidth, canPin = true }: Omit<ColumnChooserProps<Column>, 'iconOnly'>) {
  const words = usePanelWords();
  const reader = useReader();
  const hint = useId();
  const list = useRef<HTMLUListElement>(null);
  const columns = inOrder(given);
  const number = (value: number) => formatNumber(value, reader);
  const change = (id: string, part: Partial<ChooserColumn>) => onChange(inOrder(columns.map(one => (one.id === id ? { ...one, ...part } : one))));
  /* A pinned column moves among the pinned ones, and the others among themselves. */
  const canMove = (at: number, by: -1 | 1) => Boolean(columns[at + by]) && Boolean(columns[at + by]!.isPinned) === Boolean(columns[at]!.isPinned);
  const move = (at: number, by: -1 | 1) => {
    if (!canMove(at, by)) return;
    const next = [...columns];
    const [column] = next.splice(at, 1);
    next.splice(at + by, 0, column!);
    onChange(next);
    announce(fill(words.moved, column!.title, number(at + by + 1), number(next.length)));
    /* React may put the row in its new place by taking it out, and the focus goes with it. */
    const { activeElement: focused } = document;
    requestAnimationFrame(() => { if (focused instanceof HTMLElement && list.current?.contains(focused)) focused.focus(); });
  };
  const onKeyDown = (event: KeyboardEvent, at: number) => {
    const by = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!by) return;
    event.preventDefault();
    move(at, by);
  };
  const resize = (one: Column, step: -1 | 1) => announce(fill(words.pixels, one.title, number(onWidth!(one.id, step))));
  return (
    <div className="lz-chooser">
      <p className="lz-field-hint" id={hint}>{words.columnsHint}</p>
      <ul ref={list}>
        {columns.map((one, at) => (
          <li key={one.id} data-column={one.id}>
            <Checkbox label={one.title} checked={one.isShown || Boolean(one.isFixed)} aria-disabled={one.isFixed || undefined} aria-describedby={hint} onKeyDown={event => onKeyDown(event, at)} onChange={isShown => { if (!one.isFixed) change(one.id, { isShown }); }} />
            <IconButton size="sm" variant="quiet" icon="up" label={fill(words.earlier, one.title)} aria-disabled={!canMove(at, -1) || undefined} onClick={() => move(at, -1)} />
            <IconButton size="sm" variant="quiet" icon="down" label={fill(words.later, one.title)} aria-disabled={!canMove(at, 1) || undefined} onClick={() => move(at, 1)} />
            {onWidth ? (
              <>
                <IconButton size="sm" variant="quiet" icon="minus" label={fill(words.narrower, one.title)} aria-disabled={!one.isShown || undefined} onClick={() => { if (one.isShown) resize(one, -1); }} />
                <IconButton size="sm" variant="quiet" icon="plus" label={fill(words.wider, one.title)} aria-disabled={!one.isShown || undefined} onClick={() => { if (one.isShown) resize(one, 1); }} />
              </>
            ) : null}
            {canPin ? <ToggleButton size="sm" icon="pin" iconOnly label={fill(words.pin, one.title)} pressed={Boolean(one.isPinned)} onChange={isPinned => change(one.id, { isPinned })} /> : null}
          </li>
        ))}
      </ul>
      <Button size="sm" onClick={() => { onUsual(); announce(words.isUsual); }}>{words.usual}</Button>
    </div>
  );
}
