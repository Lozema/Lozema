/** @jsxImportSource react */
import { arrangeColumns, arrangedColumns, cardsOf, shownRows, tellProblem, widenColumn } from '@lozema/bridge/list-parts';
import { showToast } from '@lozema/react';
import { ColumnChooser, ExportDialog, ViewSwitch, type ExportChoice, type ExportDialogProps } from '@lozema/react/grid-panels';
import { GridRowSelectionMixin, stringFormat, type IDataGrid, type ListRequest, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { download } from './download.ts';
import { ask, say, zone } from './page.tsx';

/** What these parts need of a `ListGrid`. */
export interface PanelsGrid extends IDataGrid {
  readonly domNode: HTMLElement;
  readonly slickGrid: unknown;
  readonly view: unknown;
  readonly isPhone: boolean;
  readonly wantsCards: boolean;
  keepCards: (isOn: boolean) => void;
  usualColumns: () => void;
  conditionOf: (field: string) => string;
  persistSettings: () => unknown;
}

/** The columns of a list, and whether its rows are a table or cards. Both are kept for the person. `title` is the field that heads a card. On a phone a list is made of cards already. It also says when the list could not be loaded. `isHidden` while the list has no room for its columns. */
export function ListLook({ grid, title, isHidden = false }: { grid: PanelsGrid; title: string; isHidden?: boolean }) {
  const [columns, setColumns] = useState(() => arrangedColumns(grid));
  const [hasCards, setCards] = useState(grid.wantsCards);
  const cards = useRef<ReturnType<typeof cardsOf>>(null);
  const show = (isOn: boolean) => { (cards.current ??= cardsOf(grid, { title, selection: GridRowSelectionMixin.tryGetInstance(grid) })).show(isOn); };
  /* The cells are drawn by React too, which cannot happen in the middle of this drawing. */
  const start = useEffectEvent(() => { if (grid.wantsCards) queueMicrotask(() => show(true)); });
  useEffect(() => {
    tellProblem(grid);
    start();
  }, [grid]);
  const drawn = () => { setColumns(arrangedColumns(grid)); cards.current?.draw(); };
  return grid.isPhone || isHidden ? null : (
    <>
      <ColumnChooser columns={columns} iconOnly canPin={!hasCards} onChange={next => { arrangeColumns(grid, next.map(one => ({ ...one, isPinned: Boolean(one.isPinned) }))); drawn(); }} onUsual={() => { grid.usualColumns(); drawn(); }}
        onWidth={hasCards ? undefined : (id, step) => widenColumn(grid, id, step)} />
      <ViewSwitch value={hasCards ? 'cards' : 'table'} onChange={view => { const isOn = view === 'cards'; grid.keepCards(isOn); setCards(isOn); show(isOn); }} />
    </>
  );
}

interface Columns extends ServiceResponse { Columns: { Id: string; Title: string }[]; CanTotal: boolean; Most: number }
export interface ExportProps { service: string; request: () => ListRequest; grid?: PanelsGrid | undefined; chosen?: (() => readonly (number | string)[]) | undefined }
/** The most records that ListExport.cs takes one by one. */
const MOST_CHOSEN = 1000;

/** Asks which rows and columns go into the file, and downloads it. */
export function ExportList({ service, request, grid, chosen, onClose }: ExportProps & { onClose: () => void }) {
  const [dialog, setDialog] = useState<Omit<ExportDialogProps, 'open' | 'onClose' | 'onExport'> | null>(null);
  const shown = grid ? shownRows(grid) : null;
  const ids = chosen?.() ?? [];
  /* What the list shows is asked for once, when the dialog opens. */
  const start = useEffectEvent(() => {
    ask<Columns>(`${service}Columns`, {}).then(({ Columns: all, CanTotal, Most }) => {
      const now = shown?.columns.map(id => grid!.conditionOf(id)) ?? [];
      const known = [...new Set(now)].filter(id => all.some(one => one.Id === id));
      setDialog({
        columns: all.map(one => ({ id: one.Id, title: one.Title })), shown: known.length ? known : all.map(one => one.Id), canTotal: CanTotal, most: Most,
        rows: { ...(chosen && ids.length <= MOST_CHOSEN ? { chosen: ids.length } : {}), ...(shown?.page.take ? { page: shown.page.count } : {}), all: shown?.total ?? 0 },
      });
    }, (error: unknown) => { showToast((error as Error).message, { tone: 'danger' }); onClose(); });
  });
  useEffect(() => start(), []);
  const save = async (choice: ExportChoice, signal: AbortSignal) => {
    const part = choice.rows === 'page' ? { Skip: shown!.page.skip, Take: shown!.page.take } : choice.rows === 'chosen' ? { Chosen: ids.map(String) } : {};
    const name = await download(service, { ...request(), ...part, Columns: choice.columns, HasTotals: choice.hasTotals, Format: choice.format, TimeZone: zone }, signal);
    showToast(stringFormat(say('Site.Export.Done'), name));
  };
  return dialog ? <ExportDialog open {...dialog} onExport={save} onClose={onClose} /> : null;
}
