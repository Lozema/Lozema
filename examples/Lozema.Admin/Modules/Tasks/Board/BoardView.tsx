/** @jsxImportSource react */
import { arrowStep, isRtl } from '@lozema/core';
import { announce, Button, Icon, IconButton, MenuButton, StatusDot, TextInput, type MenuEntry } from '@lozema/react';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Task } from '../client.ts';
import type { TaskGroup } from '../List/lines.ts';
import { number } from '../parts.tsx';
import { keyIn, toggled, type BoardLayout } from './boardLayout.ts';
import { cellOf, placeOf, type Board, type Cell, type Count, type Division, type Limit, type Place } from './boardState.ts';
import type { BoardStore } from './boardStore.ts';
import { text } from './boardText.ts';
import { Card, focusOnce } from './Card.tsx';
import { dragCards } from './dragCards.ts';

export interface BoardViewProps {
  store: BoardStore;
  board: Board;
  division: Division;
  layout: BoardLayout;
  onLayout: (part: Partial<BoardLayout>) => void;
  /** Everything in the menu of a card that does not move it. */
  menuOf: (task: Task) => MenuEntry[];
  /** Null where nobody may add a card. */
  onAdd: ((title: string, place: Place) => Promise<number | null>) | null;
  onLimit: (column: TaskGroup, limit: Limit | undefined) => void;
  onProblem: (error: unknown) => void;
}
const NO_COUNTS = {};
const isIn = (place: Place | null, column: string, lane: string) => place?.column === column && place.lane === lane;

/** What the head of a column says about its limit, in words and not only with a color. */
function LimitMark({ limit }: { limit: Limit }) {
  const used = limit.Used ?? 0;
  const key = used > limit.Most ? 'OverLimit' : used === limit.Most ? 'AtLimit' : 'Limit';
  return <span className="task-limit" data-level={key === 'Limit' ? undefined : key} title={text(key, number(used), number(limit.Most))}><span className="lz-sr">{text(key, number(used), number(limit.Most))}</span><span aria-hidden="true" className="lz-num" dir="ltr">{number(used)}/{number(limit.Most)}</span></span>;
}

/** A field at the head of a cell. It stays open for the next card. */
function QuickCard({ name, onAdd, onClose }: { name: string; onAdd: (title: string) => Promise<boolean>; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [isBusy, setBusy] = useState(false);
  const add = async () => {
    if (isBusy) return;
    if (!title.trim()) { onClose(); return; }
    setBusy(true);
    if (await onAdd(title.trim())) setTitle('');
    setBusy(false);
  };
  return (
    <li className="task-quick">
      <TextInput ref={focusOnce} aria-label={text('AddTo', name)} placeholder={text('AddHint')} value={title} maxLength={300} readOnly={isBusy} onChange={setTitle} onBlur={() => { if (!title.trim()) onClose(); }}
        onKeyDown={event => {
          if (event.key === 'Enter') void add();
          else if (event.key === 'Escape') onClose();
          else return;
          event.preventDefault();
          event.stopPropagation();
        }} />
    </li>
  );
}

export function BoardView({ store, board, division, layout, onLayout, menuOf, onAdd, onLimit, onProblem }: BoardViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: number; over: Place | null; closed: ReadonlySet<string> } | null>(null);
  const [adding, setAdding] = useState<{ column: string; lane: string } | null>(null);
  const [naming, setNaming] = useState<number | null>(null);
  /** The card that gets the focus back once it is drawn in its new place. */
  const focused = useRef<number | null>(null);
  /** The card that was moved with the keys. When the server refuses, it is drawn anew in its old place, and the focus follows it there too. */
  const carried = useRef<number | null>(null);
  useLayoutEffect(() => {
    const id = focused.current ?? (document.activeElement === document.body ? carried.current : null);
    const link = id === null ? null : root.current!.querySelector<HTMLElement>(`[data-card="${id}"] .task-title a`);
    if (!link) return;
    focused.current = null;
    link.focus();
    link.closest('li')!.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  const columns = useMemo(() => board.columns.filter(({ group }) => !layout.hidden.includes(keyIn(division, 'column', group.Key))), [board.columns, division, layout.hidden]);
  const lanes = useMemo(() => board.lanes ?? [{ Key: '', Name: '', Count: 0 }], [board.lanes]);
  const nameOf = (place: Place) => {
    const column = board.columns.find(one => one.group.Key === place.column)?.group.Name ?? '';
    const lane = board.lanes?.find(one => one.Key === place.lane)?.Name;
    return lane ? text('InLane', column, lane) : column;
  };
  const isFolded = (kind: 'column' | 'lane', key: string) => layout.folded.includes(keyIn(division, kind, key));
  const fold = (kind: 'column' | 'lane', key: string) => onLayout({ folded: toggled(layout.folded, keyIn(division, kind, key)) });

  const go = (task: Task, to: Place) => {
    if (!store.move(task.TaskId, to)) return;
    announce(text('CardMoved', task.Title, nameOf(to), number(to.index + 1), number(Math.max(cellOf(store.state().board!, to.column, to.lane).count, to.index + 1))));
  };
  const byKeys = (task: Task, to: Place) => { focused.current = task.TaskId; carried.current = task.TaskId; go(task, to); };
  const mayGo = (id: number, to: Place) => !('refused' in store.answer(id, to));

  const listener = useEffectEvent((what: 'start' | 'over' | 'end', id: number | null, place: Place | null) => {
    if (what === 'start') {
      store.hold(true);
      const from = placeOf(board, id!)!;
      /* Where it cannot go is marked while it is held. */
      const closed = new Set(columns.flatMap(({ group }) => lanes.filter(lane => !mayGo(id!, { column: group.Key, lane: lane.Key, index: 0 }) && !isIn(from, group.Key, lane.Key)).map(lane => `${group.Key}|${lane.Key}`)));
      setDrag({ id: id!, over: null, closed });
    } else if (what === 'over') setDrag(now => now && { ...now, over: place });
    else {
      if (drag && place) go(board.tasks.get(drag.id)!, place);
      setDrag(null);
      store.hold(false);
    }
  });
  const mayDrag = useEffectEvent((id: number) => Boolean(board.tasks.get(id)?.MayEdit));
  useEffect(() => dragCards(root.current!, { mayDrag: id => mayDrag(id), onStart: id => listener('start', id, null), onOver: place => listener('over', null, place), onEnd: place => listener('end', null, place) }), []);

  const moves = (task: Task): MenuEntry[] => {
    const from = placeOf(board, task.TaskId);
    if (!task.MayEdit || !from) return [];
    const { ids } = cellOf(board, from.column, from.lane);
    const step = (by: -1 | 1) => () => byKeys(task, { ...from, index: from.index + by });
    return [
      { text: text('MoveTo'), icon: 'arrow', items: board.columns.filter(one => one.group.Key !== from.column).map(({ group }) => { const to = { column: group.Key, lane: from.lane, index: 0 }; return { text: group.Name, disabled: !mayGo(task.TaskId, to), onSelect: () => byKeys(task, to) }; }) },
      ...(board.lanes && division.lanes !== 'project' ? [{ text: text('MoveToLane'), icon: 'list' as const, items: board.lanes.filter(lane => lane.Key !== from.lane).map(lane => ({ text: lane.Name, onSelect: () => byKeys(task, { column: from.column, lane: lane.Key, index: 0 }) })) }] : []),
      { text: text('Up'), icon: 'up', shortcut: 'Alt ↑', disabled: from.index === 0, onSelect: step(-1) },
      { text: text('Down'), icon: 'down', shortcut: 'Alt ↓', disabled: from.index >= ids.length - 1, onSelect: step(1) },
      { text: text('Rename'), icon: 'edit', shortcut: 'F2', onSelect: () => setNaming(task.TaskId) },
      'separator',
    ];
  };
  const latest = useRef({ moves, menuOf, onKey: null as ((task: Task, event: KeyboardEvent) => void) | null });
  const onKey = (task: Task, event: KeyboardEvent) => {
    if (!task.MayEdit || !(event.target as Element).closest('.task-title a')) return;
    if (event.key === 'F2') { event.preventDefault(); setNaming(task.TaskId); return; }
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const from = placeOf(board, task.TaskId)!;
    const across = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    const down = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!across && !down) return;
    /* Also at the end of the row, where the browser would otherwise leave the page. */
    event.preventDefault();
    if (down) {
      const index = from.index + down;
      if (index >= 0 && index < cellOf(board, from.column, from.lane).ids.length) byKeys(task, { ...from, index });
      return;
    }
    const at = columns.findIndex(one => one.group.Key === from.column);
    const next = (across > 0 ? columns.slice(at + 1) : columns.slice(0, Math.max(at, 0)).toReversed()).map(one => ({ column: one.group.Key, lane: from.lane, index: 0 })).find(to => mayGo(task.TaskId, to));
    if (next) byKeys(task, { ...next, index: Math.min(from.index, cellOf(board, next.column, next.lane).ids.length) });
    else announce(text('NoColumn'));
  };
  useLayoutEffect(() => { latest.current = { moves, menuOf, onKey }; });
  /* These never change, so a card is drawn anew only when it is another one. */
  const [stable] = useState(() => ({
    menu: (task: Task) => [...latest.current.moves(task), ...latest.current.menuOf(task)],
    onKey: (task: Task, event: KeyboardEvent) => latest.current.onKey?.(task, event),
    onName: (task: Task, title: string | null) => { setNaming(null); focused.current = task.TaskId; if (title) store.edit(task.TaskId, { Title: title }); },
  }));
  const countsOf = useCallback((id: number): Readonly<Record<string, Count>> => {
    const found = Object.entries(board.facts).flatMap(([key, of]) => (of[id] ? [[key, of[id]] as const] : []));
    return found.length ? Object.fromEntries(found) : NO_COUNTS;
  }, [board.facts]);

  const cards = (cell: Cell, column: string, lane: string): ReactNode[] => {
    const all: ReactNode[] = cell.ids.map(id => (
      <Card key={id} task={board.tasks.get(id)!} counts={countsOf(id)} facts={layout.facts} isCompact={layout.compact} isMoving={drag?.id === id} isNaming={naming === id} {...stable} />
    ));
    if (!drag || !isIn(drag.over, column, lane)) return all;
    const others = cell.ids.filter(id => id !== drag.id);
    const before = others[drag.over!.index];
    return all.toSpliced(before === undefined ? all.length : cell.ids.indexOf(before), 0, <li key="drop" className="task-drop" aria-hidden="true" />);
  };

  return (
    <div ref={root} className="task-board" onPointerDown={() => { carried.current = null; }} data-dragging={drag ? true : undefined} data-compact={layout.compact || undefined}>
      <div className="task-board-heads">
        {columns.map(({ group, limit }) => {
          const isShut = isFolded('column', group.Key);
          return (
            <header key={group.Key} className="task-column-head" data-folded={isShut || undefined}>
              <IconButton size="sm" variant="quiet" icon="down" aria-expanded={!isShut} label={text(isShut ? 'Unfold' : 'Fold', group.Name)} onClick={() => fold('column', group.Key)} />
              <h2>{group.Tone ? <StatusDot tone={group.Tone}><bdi>{group.Name}</bdi></StatusDot> : <bdi>{group.Name}</bdi>}</h2>
              {limit ? <LimitMark limit={limit} /> : null}
              {limit?.Used === group.Count ? null : <span className="lz-num task-count" title={text('Cards', number(group.Count))}><span className="lz-sr">{text('Cards', number(group.Count))}</span><span aria-hidden="true">{number(group.Count)}</span></span>}
              {isShut ? null : (
                <MenuButton size="sm" variant="quiet" icon="more" iconOnly label={text('ColumnMenu', group.Name)} items={[
                  { text: text('HideColumn'), icon: 'eye', onSelect: () => onLayout({ hidden: toggled(layout.hidden, keyIn(division, 'column', group.Key)) }) },
                  ...(board.mayLimit && division.by === 'status' ? [{ text: text('SetLimit'), icon: 'stop' as const, onSelect: () => onLimit(group, limit) }] : []),
                ]} />
              )}
            </header>
          );
        })}
      </div>
      {lanes.map(lane => {
        const isShut = board.lanes !== null && isFolded('lane', lane.Key);
        const row = isShut ? null : (
          <div className="task-lane-cells">
            {columns.map(({ group }) => {
              const cell = cellOf(board, group.Key, lane.Key);
              const name = board.lanes ? text('InLane', group.Name, lane.Name) : group.Name;
              const here = { column: group.Key, lane: lane.Key };
              const isNarrow = isFolded('column', group.Key);
              return (
                <section key={group.Key} className="task-cell" aria-label={text('CellName', name, number(cell.count))} data-cell data-column={group.Key} data-lane={lane.Key} data-folded={isNarrow || undefined}
                  data-over={isIn(drag?.over ?? null, group.Key, lane.Key) || undefined} data-closed={drag?.closed.has(`${group.Key}|${lane.Key}`) || undefined}>
                  {isNarrow ? <span className="lz-num task-count" aria-hidden="true">{number(cell.count)}</span> : (
                    <>
                      {onAdd ? <Button size="sm" variant="quiet" icon="plus" aria-label={text('AddTo', name)} onClick={() => setAdding(here)}>{text('Add')}</Button> : null}
                      <ul>
                        {adding && isIn({ ...adding, index: 0 }, group.Key, lane.Key) ? (
                          <QuickCard name={name} onClose={() => setAdding(null)} onAdd={async title => (await onAdd!(title, { ...here, index: 0 })) !== null} />
                        ) : null}
                        {cards(cell, group.Key, lane.Key)}
                      </ul>
                      {cell.count > cell.ids.length ? (
                        <Button size="sm" variant="quiet" onClick={async () => {
                          try {
                            const [first] = await store.more(group.Key, lane.Key);
                            if (first) focused.current = first;
                          } catch (error) { onProblem(error); }
                        }}>{text('More', number(cell.count - cell.ids.length))}</Button>
                      ) : null}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        );
        return board.lanes ? (
          <section key={lane.Key} className="task-lane" aria-label={lane.Name}>
            <h3><button type="button" aria-expanded={!isShut} onClick={() => fold('lane', lane.Key)}><Icon name="down" /><bdi>{lane.Name}</bdi> <span className="lz-num task-count">{number(lane.Count)}</span></button></h3>
            {row}
          </section>
        ) : <div key="all">{row}</div>;
      })}
    </div>
  );
}
