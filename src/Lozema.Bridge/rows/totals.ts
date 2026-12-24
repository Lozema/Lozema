import { DETAIL, viewOf, type List } from './framework.ts';

/* The parts of the framework that this file uses. */
interface Column { id?: string; field?: string; groupTotalsFormat?: () => Node | string }
interface TotalsGrid {
  getColumns(): Column[];
  getFooterRowColumn(id: string): HTMLElement | null;
  readonly onFooterRowCellRendered: { subscribe(handler: () => void): void };
}
export interface Totals {
  /** What the numbers cover, because a reader cannot see it: "Total of this page" or "Total of all results". */
  label: string;
  /** The columns with a total, by their field, and how the number is written. */
  columns: Readonly<Record<string, (sum: number) => Node | string>>;
  /** The sums of all results, from the server. Without it the rows that the page has loaded are added up. */
  read?: (() => Promise<Readonly<Record<string, number>>>) | undefined;
}

/** Writes totals below a list whose options have `showFooterRow: true`. They follow each search, filter and page, and the columns wherever they are moved. Returns a function that adds up again, after a row was changed in place. */
export function showTotals(list: List, { label, columns, read }: Totals): () => void {
  const [grid, view] = [list.slickGrid as TotalsGrid, viewOf(list)];
  let sums: Readonly<Record<string, number>> | null = null;
  let turn = 0;

  const cellOf = (id: string): DocumentFragment => {
    const cell = document.createDocumentFragment();
    const shown = grid.getColumns().filter(column => column.field);
    const at = shown.find(column => column.id === id);
    if (!sums || !at) return cell;
    const totals = shown.filter(({ field }) => columns[field!]);
    /* On a phone the one column is a card, and has them all. */
    const own = shown.length === 1 ? Object.keys(columns) : columns[at.field!] ? [at.field!] : [];
    if (at === (shown.find(column => !totals.includes(column)) ?? shown[0]) && (totals.length || own.length)) cell.append(label, ' ');
    for (const field of own) {
      const strong = document.createElement('strong');
      strong.append(columns[field]!(sums[field] ?? 0));
      cell.append(strong, ' ');
    }
    return cell;
  };
  const draw = () => {
    /* An answer can arrive after the list is gone. */
    if (!grid.getColumns()) return;
    for (const column of grid.getColumns()) {
      /* The grid empties its footer whenever its rows change, and asks this for the content. */
      column.groupTotalsFormat = () => cellOf(column.id!);
      grid.getFooterRowColumn(column.id!)?.replaceChildren(cellOf(column.id!));
    }
  };
  const add = async () => {
    turn += 1;
    const mine = turn;
    let next: typeof sums = null;
    if (read) {
      /* Without the totals the list still works. An old number under a new search would be wrong. */
      try { next = await read(); } catch { /* It stays empty. */ }
    } else next = Object.fromEntries(Object.keys(columns).map(field => [field, view.getItems().reduce((sum, item) => sum + (DETAIL in item ? 0 : Number(item[field] ?? 0)), 0)]));
    if (mine !== turn) return;
    sums = next;
    draw();
  };
  let isWaiting = false;
  grid.onFooterRowCellRendered.subscribe(() => {
    if (isWaiting) return;
    isWaiting = true;
    queueMicrotask(() => { isWaiting = false; draw(); });
  });
  view.onDataLoaded.subscribe(() => { void add(); });
  void add();
  return () => { void add(); };
}

export interface GroupTotal<Row> {
  name: string;
  of: (row: Row) => number;
  /** Without it the plain number. */
  format?: ((sum: number) => Node | string) | undefined;
}

/** For the `title` of `groupRows`: the text of a group with sums behind it. They cover the rows that the page has loaded, so the text should say so when the group goes on on the next page. */
export function withTotals<Row extends object>(text: Node | string, rows: readonly Row[], totals: readonly GroupTotal<Row>[]): DocumentFragment {
  const line = document.createDocumentFragment();
  line.append(text);
  const own = rows.filter(row => !(DETAIL in row));
  for (const { name, of, format = String } of totals) {
    const total = document.createElement('span');
    total.className = 'lz-group-total';
    total.append(`${name}: `, format(own.reduce((sum, row) => sum + of(row), 0)));
    line.append(total);
  }
  return line;
}
