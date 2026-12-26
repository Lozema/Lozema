/** @jsxImportSource react */
import { arrowStep, formatNumber, isRtl } from '@lozema/core';
import { useEffect, useEffectEvent, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { NodeRow } from '../advanced-data/records/nodes';
import { useNodes } from '../advanced-data/records/useNodes';
import { announce, Button, Callout, Icon, MenuButton, Spinner, useReader, useTexts, type MenuEntry } from '../index';
import { dragItems } from '../shared/drag';
import { knownNodes, shares, toggled, treeMove, upFrom, type TreeMove, type TreePlace, type WorkNode } from './branches';
import { useSeen } from './useSeen';
import { useSay } from './words';

export interface WorkTreeProps {
  /** What the tree holds: "Categories". */
  label: string;
  /** The tree as it is now. The page holds it, also what was loaded and moved. */
  nodes: readonly WorkNode[];
  /** The node that is shown beside the tree, if any. */
  selected?: string | null | undefined;
  /** A press on a node. Without it a press chooses the node, when `onChosen` is there. */
  onSelect?: ((id: string, node: WorkNode) => void) | undefined;
  /** Brings what is below a node with `more`. Put it into `nodes` with `withBelow`. */
  onLoad?: ((node: WorkNode) => Promise<void>) | undefined;
  /** Somebody moved a node. Put it into `nodes` with `moveNode`. When the server refuses, take the tree of before and return the reason, which the person then reads. */
  onMove?: ((move: TreeMove) => Promise<string | void> | void) | undefined;
  /** Whether a node may leave its place at all. The server checks again. */
  canMove?: ((node: WorkNode) => boolean) | undefined;
  /** Whether a node may go below another one, or to the top level for null. */
  canMoveTo?: ((node: WorkNode, parent: WorkNode | null) => boolean) | undefined;
  /** The ids that are chosen. */
  chosen?: readonly string[] | undefined;
  /** Shows a box for each node. `change` says which one was pressed. */
  onChosen?: ((chosen: string[], change: { id: string; isChosen: boolean }) => void) | undefined;
  /** `below`: a chosen node stands for all below it, also for what is not loaded. `one`: for itself only. */
  chooses?: 'below' | 'one' | undefined;
  /** The ids of the branches that are open at first, beside those above `selected`. */
  defaultOpen?: readonly string[] | undefined;
  /** In pixels. Then the tree scrolls by itself. Without it, it is as high as its rows. */
  height?: number | undefined;
  /** More entries for the menu of a node. */
  nodeMenu?: ((node: WorkNode) => readonly MenuEntry[]) | undefined;
}

type Side = 'before' | 'inside' | 'after';
interface Over {
  id: string | null;
  side: Side;
}
/** A closed branch opens when something is held over it for so long. */
const HOLD_MS = 700;
const NONE: readonly string[] = [];
const ROW = '[role="treeitem"]';

/** The row at this point of the window, and which part of it: the middle means inside. */
const sideAt = (box: HTMLElement, x: number, y: number): Over | null => {
  const found = document.elementFromPoint(x, y);
  if (!found || !box.contains(found)) return null;
  const row = found.closest<HTMLElement>(ROW);
  if (!row) return { id: null, side: 'after' };
  const { top, height } = row.getBoundingClientRect();
  const part = (y - top) / height;
  return { id: row.dataset['id']!, side: part < 0.3 ? 'before' : part > 0.7 ? 'after' : 'inside' };
};

/**
 * A hierarchy that people change: they move nodes, choose several, and go through thousands. To look something up `TreeView` is enough.
 * Whatever goes with a pointer also goes with the menu of a node, and with Alt and the arrow keys.
 */
export function WorkTree({ label, nodes, selected = null, onSelect, onLoad, onMove, canMove, canMoveTo, chosen = NONE, onChosen, chooses = 'below', defaultOpen, height, nodeMenu }: WorkTreeProps) {
  const say = useSay();
  const reader = useReader();
  const texts = useTexts();
  const { list, rows, entry, loading, failed, setActive, setOpen, isOpen, canOpen, show, focus, keys } = useNodes({ nodes, selected, startOpen: defaultOpen, onLoad, failedText: say('failed') });
  const [first, end, rowHeight] = useSeen(list, rows.length);
  const known = useMemo(() => knownNodes(nodes), [nodes]);
  const isWhole = chooses === 'below';
  const marks = useMemo(() => shares(nodes, new Set(chosen), isWhole), [nodes, chosen, isWhole]);
  const [drag, setDrag] = useState<{ id: string; over: Over | null } | null>(null);
  /** The node whose new place is being looked for. */
  const [taken, setTaken] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const mayMove = (id: string) => { const one = known.get(id); return Boolean(onMove) && saving === null && one !== undefined && (canMove?.(one.node) ?? true); };
  const moveOf = (id: string, to: TreePlace): TreeMove | null => {
    const move = treeMove(nodes, known, id, to);
    const parent = to.parent === null ? null : known.get(to.parent)!.node;
    return move && (move.from.parent === to.parent || (canMoveTo?.(known.get(id)!.node, parent) ?? true)) ? move : null;
  };
  const go = async (move: TreeMove | null, id: string) => {
    const { text } = known.get(id)!.node;
    setTaken(null);
    if (!move) {
      announce(say('refused', text), true);
      return;
    }
    setProblem(null);
    setSaving(id);
    /* Opened at once, so that the node does not vanish while it is saved. */
    const { parent: into, index: at } = move.to;
    if (into !== null && at !== null) setOpen(now => new Set([...now, into]));
    let reason: string | void | null = null;
    try {
      reason = await onMove!(move);
    } catch {
      reason = '';
    }
    setSaving(null);
    if (typeof reason === 'string') {
      const said = `${say('back', text)} ${reason}`.trim();
      setProblem(said);
      announce(said, true);
      return;
    }
    const parent = move.to.parent === null ? null : known.get(move.to.parent)!.node;
    if (parent && at === null) show(parent, true);
    const place = parent?.text ?? say('topLevel');
    announce(say('moved', text, at === null ? place : say('at', place, formatNumber(at + 1, reader))));
  };
  /** With the keys and the menu the focus goes along. */
  const byKeys = (id: string, to: TreePlace) => { void go(moveOf(id, to), id).then(() => focus(id)); };
  const steps = (id: string) => {
    const { parent, index } = known.get(id)!;
    const beside = parent ? parent.nodes! : nodes;
    const above = beside[index - 1];
    const up = parent && known.get(parent.id)!;
    return {
      up: index > 0 ? { parent: parent?.id ?? null, index: index - 1 } : null,
      down: index < beside.length - 1 ? { parent: parent?.id ?? null, index: index + 1 } : null,
      in: above ? { parent: above.id, index: null } : null,
      out: up ? { parent: up.parent?.id ?? null, index: up.index + 1 } : null,
      above, parent,
    };
  };
  const placeOf = ({ id, side }: Over): TreePlace => {
    if (id === null) return { parent: null, index: null };
    const { node, parent, index } = known.get(id)!;
    if (side === 'inside') return { parent: id, index: null };
    /* Below an open branch its first node follows. */
    if (side === 'after' && isOpen(node)) return { parent: id, index: 0 };
    const held = drag ? known.get(drag.id) : undefined;
    /* The one that is held does not count. */
    const gone = held && held.parent?.id === parent?.id && held.index < index ? 1 : 0;
    return { parent: parent?.id ?? null, index: index - gone + (side === 'after' ? 1 : 0) };
  };

  const isMovable = Boolean(onMove);
  const mayDrag = useEffectEvent(mayMove);
  const onDrag = useEffectEvent((what: 'start' | 'over' | 'end', id: string | null, over: Over | null) => {
    if (what === 'start') setDrag({ id: id!, over: null });
    else if (what === 'over') setDrag(now => now && { ...now, over });
    else {
      setDrag(null);
      if (drag && over) {
        const move = moveOf(drag.id, placeOf(over));
        /* Where it was is no fault. */
        if (move || over.id !== drag.id) void go(move, drag.id);
      }
    }
  });
  useEffect(() => (isMovable ? dragItems<Over>(list.current!, { item: 'data-id', ghost: 'lz-work-ghost', placeAt: (x, y) => sideAt(list.current!, x, y), mayDrag: id => mayDrag(id), onStart: id => onDrag('start', id, null), onOver: over => onDrag('over', null, over), onEnd: over => onDrag('end', null, over) }) : undefined), [list, isMovable]);

  const held = drag?.over?.side === 'inside' ? drag.over.id : null;
  const openHeld = useEffectEvent((id: string) => { const { node } = known.get(id)!; if (!isOpen(node) && canOpen(node)) show(node, true); });
  useEffect(() => {
    if (held === null) return undefined;
    const timer = setTimeout(() => openHeld(held), HOLD_MS);
    return () => clearTimeout(timer);
  }, [held]);

  const choose = (id: string) => {
    if (!onChosen) return;
    const isChosen = marks.get(id)!.share !== 'all';
    onChosen([...toggled(known, new Set(chosen), id, isChosen, isWhole)], { id, isChosen });
  };
  const press = (node: WorkNode) => {
    if (taken !== null) void go(moveOf(taken, { parent: node.id, index: null }), taken);
    else if (onSelect) onSelect(node.id, node);
    else choose(node.id);
  };
  const onKey = (event: KeyboardEvent<HTMLElement>, row: NodeRow) => {
    /* The menu of the node has the keys for itself. */
    if (event.target !== event.currentTarget) return;
    const { id } = row.node;
    if (event.key === 'Escape' && taken !== null) setTaken(null);
    else if (event.key === ' ' && onChosen && taken === null) choose(id);
    else if (event.altKey && !event.ctrlKey && !event.metaKey && mayMove(id)) {
      const across = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
      const way = steps(id)[event.key === 'ArrowUp' ? 'up' : event.key === 'ArrowDown' ? 'down' : across > 0 ? 'in' : 'out'];
      if (!across && event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      if (way) byKeys(id, way);
    } else {
      keys(event, row, press);
      return;
    }
    /* Also at an end, where the browser would otherwise leave the page. */
    event.preventDefault();
    event.stopPropagation();
  };
  const menuOf = (id: string): MenuEntry[] => {
    const own: MenuEntry[] = [];
    if (mayMove(id)) {
      const { above, parent, ...ways } = steps(id);
      const entryOf = (text: string, icon: 'up' | 'down' | 'next' | 'back', key: string, to: TreePlace | null): MenuEntry => ({ text, icon, shortcut: key, disabled: !to || !moveOf(id, to), onSelect: () => byKeys(id, to!) });
      own.push(
        entryOf(say('up'), 'up', 'Alt ↑', ways.up), entryOf(say('down'), 'down', 'Alt ↓', ways.down),
        ...(above ? [entryOf(say('in', above.text), 'next', reader.language === 'ar' ? 'Alt ←' : 'Alt →', ways.in)] : []),
        ...(parent ? [entryOf(say('out', parent.text), 'back', reader.language === 'ar' ? 'Alt →' : 'Alt ←', ways.out)] : []),
        { text: say('far'), icon: 'arrow', onSelect: () => setTaken(id) },
      );
    }
    const more = nodeMenu?.(known.get(id)!.node) ?? [];
    return [...own, ...(own.length && more.length ? ['separator' as const] : []), ...more];
  };

  const isAimed = (id: string) => (drag?.over?.id === id ? drag.over.side : undefined);
  const isShut = (id: string) => (taken !== null ? !moveOf(taken, { parent: id, index: null }) : drag?.over?.id === id && drag.id !== id && !moveOf(drag.id, placeOf(drag.over)));
  const line = (row: NodeRow) => {
    const { level, position, size } = row;
    const node = row.node as WorkNode;
    const mark = marks.get(node.id)!;
    const isBusy = loading.has(node.id) || saving === node.id;
    const isShown = isOpen(node);
    const hasMenu = (onMove && (canMove?.(node) ?? true)) || nodeMenu;
    return (
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- see onKeyDown, which the rule does not follow
      <div key={node.id} role="treeitem" data-id={node.id} tabIndex={node.id === entry ? 0 : -1} aria-level={level} aria-posinset={position} aria-setsize={size} aria-expanded={canOpen(node) ? isShown : undefined}
        aria-selected={onSelect ? node.id === selected : undefined} aria-checked={onChosen ? (mark.share === 'some' ? 'mixed' : mark.share === 'all') : undefined} aria-busy={isBusy || undefined} aria-disabled={isShut(node.id) || undefined}
        aria-keyshortcuts={mayMove(node.id) ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight' : undefined}
        className="lz-item lz-node lz-work-node" style={{ '--lz-value': level - 1 }} data-over={isAimed(node.id)} data-moving={drag?.id === node.id || taken === node.id || undefined}
        onFocus={event => { if (event.target === event.currentTarget) setActive(node.id); }}
        onKeyDown={event => onKey(event, row)}
        onClick={() => press(node)}
      >
        {isBusy ? <span className="lz-node-toggle"><Spinner label={say('loading')} /></span> : canOpen(node) ? (
          /* Only for the pointer: the arrow keys do the same, and the row says whether it is open. */
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- see above
          <span className="lz-node-toggle lz-node-turn" aria-hidden="true" onClick={event => {
            event.stopPropagation();
            show(node, !isShown);
          }}><Icon name="next" /></span>
        ) : <span className="lz-node-toggle" />}
        {onChosen ? (
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the space bar does the same, and the row says whether it is chosen
          <span className="lz-work-box" data-share={mark.share} aria-hidden="true" onClick={event => {
            event.stopPropagation();
            choose(node.id);
          }}><span>{mark.share === 'all' ? <Icon name="check" /> : null}</span></span>
        ) : null}
        {node.icon ? <Icon name={node.icon} /> : null}
        <bdi className="lz-clip">{node.text}</bdi>
        {onChosen && !isWhole && mark.hasSome ? <span className="lz-work-some"><span className="lz-sr">, {say('some')}</span></span> : null}
        {failed.has(node.id) ? (
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the arrow key that opens tries again too
          <span className="lz-item-end lz-node-failed" onClick={event => {
            event.stopPropagation();
            show(node, true);
          }}><Icon name="alert" /> {say('failed')}</span>
        ) : node.note ? <span className="lz-item-end lz-muted"><bdi className="lz-num">{node.note}</bdi></span> : null}
        {hasMenu ? <NodeMenu label={texts.actionsFor.replace('#', () => node.text)} menu={() => menuOf(node.id)} isEntry={node.id === entry} hasEnd={Boolean(node.note) || failed.has(node.id)} /> : null}
      </div>
    );
  };

  /* Those in view, and the one that holds the focus wherever it is. Gaps keep the place of the others. */
  const shownRows: ReactNode[] = [];
  let next = 0;
  const gapTo = (at: number) => { if (at > next) shownRows.push(<div key={`gap ${next}`} role="presentation" className="lz-work-gap" style={{ '--lz-value': (at - next) * rowHeight }} />); };
  const focused = first > 0 || end < rows.length ? rows.findIndex(row => row.node.id === entry) : -1;
  for (const at of [...(focused >= 0 && focused < first ? [focused] : []), ...Array.from({ length: Math.min(end, rows.length) - first }, (_, index) => first + index), ...(focused >= end ? [focused] : [])]) {
    gapTo(at);
    shownRows.push(line(rows[at]!));
    next = at + 1;
  }
  gapTo(rows.length);

  const branches = useMemo(() => [...known.values()].filter(({ node }) => node.nodes?.length).map(({ node }) => node.id), [known]);
  const cancel = () => { const id = taken!; setTaken(null); focus(id); };
  const closeAll = () => {
    setOpen(new Set());
    setActive(now => (now === null ? now : (upFrom(known, now).at(-1) ?? null)));
  };
  return (
    <div className="lz-work-tree">
      <div className="lz-work-bar">
        {taken !== null ? (
          <>
            <output>{say('where', known.get(taken)?.node.text)}</output>
            <Button size="sm" disabled={!moveOf(taken, { parent: null, index: null })} onClick={() => byKeys(taken, { parent: null, index: null })}>{say('top')}</Button>
            <Button size="sm" variant="quiet" onClick={cancel}>{say('cancel')}</Button>
          </>
        ) : branches.length ? (
          <>
            <Button size="sm" variant="quiet" onClick={() => setOpen(new Set(branches))}>{say('openAll')}</Button>
            <Button size="sm" variant="quiet" onClick={closeAll}>{say('closeAll')}</Button>
          </>
        ) : null}
      </div>
      {problem === null ? null : <Callout tone="danger" title={problem} onClose={() => setProblem(null)} />}
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- one of its rows takes the focus */}
      <div ref={list} role="tree" className={height === undefined ? 'lz-nodes' : 'lz-nodes lz-work-scrolls'} style={{ '--lz-value': height }} aria-label={label} aria-multiselectable={onChosen ? true : undefined} data-over={drag?.over && drag.over.id === null ? true : undefined}>
        {shownRows}
      </div>
    </div>
  );
}

/** Its entries are made when it opens. */
function NodeMenu({ label, menu, isEntry, hasEnd }: { label: string; menu: () => MenuEntry[]; isEntry: boolean; hasEnd: boolean }) {
  const [items, setItems] = useState<readonly MenuEntry[]>([]);
  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- only keeps the events of the menu away from the row
    <span className={hasEnd ? 'lz-work-menu' : 'lz-work-menu lz-item-end'} onClick={stop} onDoubleClick={stop}>
      <MenuButton size="sm" tabIndex={isEntry ? 0 : -1} label={label} items={items} icon="more" iconOnly variant="quiet" onOpenChange={isOpen => { if (isOpen) setItems(menu()); }} />
    </span>
  );
}
