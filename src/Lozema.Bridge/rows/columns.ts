import type { List } from './framework.ts';

/* The parts of the framework's columns that this file uses. */
interface Column { id?: string; field?: string; name?: string; width?: number; minWidth?: number; maxWidth?: number; visible?: boolean; frozen?: boolean | 'start' | 'end'; togglable?: boolean }
interface ColumnsGrid {
  getAllColumns(): Column[];
  getColumns(): Column[];
  getContainerNode(): HTMLElement;
  reorderColumns(ids: string[], options: { notify?: boolean; setVisible?: string[] }): void;
  setColumns(columns: Column[]): void;
  invalidate(): void;
}
interface KeptList extends List { persistSettings(): void }
const gridOf = (list: List) => list.slickGrid as ColumnsGrid;
/** The boxes and buttons at the start and the end of a row belong to no field. They are neither chosen nor moved. */
const isOwn = (column: Column) => !column.field;

export interface ArrangedColumn {
  id: string;
  title: string;
  isShown: boolean;
  isPinned: boolean;
  /** `togglable: false` in the column: the name of the record always stays. */
  isFixed: boolean;
}

/** The columns as they stand now, with the hidden ones, for `ColumnChooser` of `@lozema/react/grid-panels`. */
export const arrangedColumns = (list: List): ArrangedColumn[] => gridOf(list).getAllColumns().filter(column => !isOwn(column))
  .map(({ id, name, visible, frozen, togglable }) => ({ id: id!, title: name ?? id!, isShown: visible !== false, isPinned: Boolean(frozen), isFixed: togglable === false }));

/** Shows these columns in this order and keeps that for the person. Pinning needs `layoutEngine: () => new FrozenLayout()` in the options of the grid; `ListGrid` with a `layout` has it. */
export function arrangeColumns(list: List, columns: readonly Pick<ArrangedColumn, 'id' | 'isShown' | 'isPinned'>[]): void {
  const grid = gridOf(list);
  const all = grid.getAllColumns();
  const wanted = new Map(columns.map(one => [one.id, one]));
  const isAnyPinned = columns.some(one => one.isPinned && one.isShown);
  const firstField = all.findIndex(column => !isOwn(column));
  const [before, after] = [all.filter((column, at) => isOwn(column) && at < firstField), all.filter((column, at) => isOwn(column) && at > firstField)].map(own => own.map(column => column.id!)) as [string[], string[]];
  for (const column of all) {
    /* What is at the start of the row stays before the pinned columns. */
    if (isOwn(column) ? isAnyPinned && before.includes(column.id!) : wanted.get(column.id!)?.isPinned) column.frozen = 'start';
    else delete column.frozen;
  }
  const shown = columns.filter(one => one.isShown || all.find(({ id }) => id === one.id)?.togglable === false);
  grid.reorderColumns([...before, ...columns.map(one => one.id), ...after], { notify: false, setVisible: [...before, ...shown.map(one => one.id), ...after] });
  grid.invalidate();
  letKeysScroll(grid);
  (list as KeptList).persistSettings();
}

/** With pinned columns nothing in the part that scrolls may take the focus, so that part takes it itself, and the arrow keys scroll it. */
function letKeysScroll(grid: ColumnsGrid): void {
  const isPinned = grid.getColumns().some(column => column.frozen);
  for (const part of grid.getContainerNode().querySelectorAll<HTMLElement>('.slick-viewport.sg-body'))
    if (isPinned && !part.classList.contains('sg-start')) part.tabIndex = 0;
    else if (part.tabIndex === 0) part.tabIndex = -1;
}

const STEP = 20;
const NARROWEST = 48;
/** Makes a column wider or narrower, as dragging the edge of its header does, and returns the new width in pixels. */
export function widenColumn(list: List, id: string, step: -1 | 1): number {
  const grid = gridOf(list);
  const column = grid.getAllColumns().find(one => one.id === id);
  if (!column) return 0;
  const { width = 0, minWidth = NARROWEST, maxWidth = Infinity } = column;
  column.width = Math.min(maxWidth, Math.max(minWidth, width + step * STEP));
  if (column.width !== width) {
    /* The same columns, so everything but the widths stays. */
    grid.setColumns(grid.getAllColumns());
    (list as KeptList).persistSettings();
  }
  return column.width;
}
