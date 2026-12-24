/** @jsxImportSource react */
import { announce, Button, Checkbox, IconButton, PopoverButton, ToggleButton } from '@lozema/react';
import { useState } from 'react';
import { number } from '../parts.tsx';
import { text } from './listText.ts';
import type { TasksGrid } from './TasksGrid.tsx';

/** Which columns stand in the table, in what order, and which stay in sight while the others scroll. The same as dragging a header, for everybody who cannot drag. */
export default function ColumnsMenu({ grid, onUsual }: { grid: TasksGrid; onUsual: () => void }) {
  return <PopoverButton icon="columns" label={text('Columns')}>{() => <Columns grid={grid} onUsual={onUsual} />}</PopoverButton>;
}

function Columns({ grid, onUsual }: { grid: TasksGrid; onUsual: () => void }) {
  const [columns, setColumns] = useState(grid.arranged);
  const arrange = (next: typeof columns) => { setColumns(next); grid.arrange(next); };
  const change = (id: string, part: Partial<(typeof columns)[number]>) => arrange(columns.map(one => (one.id === id ? { ...one, ...part } : one)));
  const move = (at: number, by: -1 | 1) => {
    const next = [...columns];
    const [column] = next.splice(at, 1);
    next.splice(at + by, 0, column!);
    arrange(next);
    announce(text('Moved', column!.title, number(at + by + 1), number(next.length)));
  };
  return (
    <div className="task-columns">
      <p>{text('ColumnsText')}</p>
      <ul>
        {columns.map((column, at) => (
          <li key={column.id} data-column={column.id}>
            <Checkbox label={column.title} checked={column.isShown} disabled={column.isFixed} onChange={isShown => change(column.id, { isShown })} />
            <IconButton size="sm" variant="quiet" icon="up" label={text('Earlier', column.title)} aria-disabled={at === 0 || undefined} onClick={() => { if (at) move(at, -1); }} />
            <IconButton size="sm" variant="quiet" icon="down" label={text('Later', column.title)} aria-disabled={at === columns.length - 1 || undefined} onClick={() => { if (at < columns.length - 1) move(at, 1); }} />
            <ToggleButton size="sm" icon="pin" iconOnly label={text('Pin', column.title)} pressed={column.isPinned} onChange={isPinned => change(column.id, { isPinned })} />
          </li>
        ))}
      </ul>
      <Button size="sm" onClick={onUsual}>{text('UsualColumns')}</Button>
    </div>
  );
}
