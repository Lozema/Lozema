import { iconMarkup } from '@lozema/core';
import type { MenuAction } from '@lozema/react';
import { dragItems, knownNodes, moveNode, placeAt, shares, sideOf, stepsOf, toggled, treeMove, upFrom, withBelow, type Known, type Over, type TreePlace, type WorkNode } from '@lozema/react/tree-rules';
import { press, set } from '../shared.ts';
import { focusCell, gridOf, isArabic, viewOf, type Item } from './framework.ts';
import { childrenOf, hold, type LocalList } from './local.ts';
import { describeTree } from './tree.ts';
import { sayMove } from './tree-words.ts';

/** What the server is asked for. `TreeListRequest` of the C# package reads it. */
export interface TreeRequest {
  /** Only what stands directly below this record. Without `Of` it is the first level. */
  Branch?: { Of?: unknown };
  /** Only the records above these. */
  Above?: unknown[];
  ContainsText?: string;
  Skip?: number;
  Take?: number;
}
export interface TreeAnswer<Row> {
  Entities?: readonly Row[] | undefined;
  /** How many there are. When it is more than what came, the rest is asked for. */
  TotalCount?: number | undefined;
}
export interface RowMove<Row> {
  row: Row;
  /** The row that it goes below, or null for the first level. */
  parent: Row | null;
  /** Its neighbours in the new place, in a tree that people put in order. Null at an end. */
  after: Row | null;
  before: Row | null;
}
export interface LoadedTree<Row> {
  /** Asks the list service, with the filters and columns of the page. The first level is what the list itself asks for. */
  ask: (request: TreeRequest) => Promise<TreeAnswer<Row>>;
  /** The key of the row above. Only read after a search, whose rows come without order. */
  parentOf: (row: Row) => unknown;
  /** Whether anything is below a row. */
  hasMore: (row: Row) => boolean;
  /** What a row is called in messages. */
  nameOf: (row: Row) => string;
  /** The field of the column that opens and closes the branches. */
  toggle: string;
  /** What a column sorts by, by its field, when that is not the value of the field itself. */
  sortValue?: Readonly<Record<string, (row: Row) => unknown>> | undefined;
  /** People put the rows in order themselves. Then a row can go between two others, as long as the list is not sorted by a column. */
  isOrdered?: boolean | undefined;
  /** Somebody moved a row. Return the row as the server has it now, or the reason why it refused. */
  onMove?: ((move: RowMove<Row>) => Promise<Row | string | void>) | undefined;
  canMove?: ((row: Row) => boolean) | undefined;
  canMoveTo?: ((row: Row, parent: Row | null) => boolean) | undefined;
  /** Shows a box in each row. The keys are those that are chosen after the press. */
  onChosen?: ((keys: unknown[], change: { row: Row; isChosen: boolean }) => void) | undefined;
  /** `below`: a chosen row stands for all below it, also for what is not loaded. `one`: for itself only. */
  chooses?: 'below' | 'one' | undefined;
  /** Whether something below a row is chosen that is not loaded yet. */
  hasChosen?: ((row: Row) => boolean) | undefined;
}
export interface LoadedBranches<Row> {
  /** Shows what the server finds, with the rows above it, or the tree as it was for an empty text. Returns how many are shown and found, or null when another search came in between. */
  find(search: string): Promise<{ shown: number; found: number } | null>;
  closeAll(): void;
  /** What is chosen from now on. */
  choose(keys: readonly unknown[]): void;
  /** The entries for moving a row, for its menu. Empty when it cannot move. */
  menuOf(row: Row): MenuAction[];
  /** Those that are loaded, from the top. */
  readonly rows: readonly Row[];
}

interface Node extends WorkNode {
  row: Item;
  nodes?: readonly Node[] | undefined;
}
/** One tree: the usual one, or what a search found. */
interface Branches {
  nodes: readonly Node[];
  open: Set<string>;
  /** The branches that are asked for, each with the number of the request. */
  asked: Map<string | null, number>;
}
/** So many rows for one request. A longer branch takes several. */
const PART = 500;
const MOST_FOUND = 200;
/** A closed branch opens when something is held over it for so long. */
const HOLD_MS = 700;
const [CHECK, SPIN] = [iconMarkup('check'), '<span class="lz-spin"></span>'];
const newTree = (): Branches => ({ nodes: [], open: new Set(), asked: new Map() });

/**
 * A tree that asks for one branch at a time, so that one with a hundred thousand records opens with one request. A branch that is open again asks nothing.
 * Moving and choosing follow the rules of `WorkTree`. Call it in `afterInit` of a list whose `usePager()` answers false, and load `@lozema/bridge/list-tree.css`.
 */
export function loadTree<Row extends object>(list: LocalList, options: LoadedTree<Row>): LoadedBranches<Row> {
  const { ask, parentOf, hasMore, nameOf, toggle, onMove, onChosen, chooses = 'below' } = options;
  const [grid, view] = [gridOf(list), viewOf(list)];
  const container = grid.getContainerNode();
  const say = sayMove(isArabic(list.domNode) ? 'ar' : 'en');
  const byCell = Boolean(grid.getOptions().enableCellNavigation);
  const idName = view.getIdPropertyName();
  const idOf = (row: object) => String((row as Item)[idName]);
  const own = (row: object) => row as Row;
  const isWhole = chooses === 'below';

  const usual = newTree();
  let tree = usual;
  let lastSearch = '';
  let searches = 0;
  let requests = 0;
  let known: ReadonlyMap<string, Known> = new Map();
  let chosen = new Set<string>();
  /** The keys as the server gave them: a number stays one. */
  const keys = new Map<string, unknown>();
  let marks: ReturnType<typeof shares> = new Map();
  let taken: string | null = null;
  let drag: { id: string; over: Over | null } | null = null;
  let saving: string | null = null;

  const nodeOf = (row: object): Node => {
    keys.set(idOf(row), (row as Item)[idName]);
    return { id: idOf(row), text: nameOf(own(row)), more: hasMore(own(row)), someChosen: options.hasChosen?.(own(row)), row: row as Item };
  };
  const nodeAt = (id: string) => known.get(id)?.node as Node | undefined;
  const rowAt = (id: string | null) => (id === null ? null : own(nodeAt(id)!.row));
  const canOpen = (node: WorkNode) => (node.nodes ? node.nodes.length > 0 : node.more === true);
  const isOpen = (node: WorkNode) => tree.open.has(node.id) && canOpen(node);
  const isLoading = (id: string) => tree.asked.has(id);
  const mark = () => {
    if (!onChosen) return;
    marks = shares(tree.nodes, chosen, isWhole);
    if (tree === usual) return;
    /* A search shows only some of a branch. Where all of it is known, that counts. */
    const all = knownNodes(usual.nodes);
    marks = new Map([...marks, ...[...shares(usual.nodes, chosen, isWhole)].filter(([id]) => all.get(id)!.node.nodes)]);
  };
  const know = () => { known = knownNodes(tree.nodes); mark(); };
  const visible = (nodes: readonly Node[], level: number, into: Item[] = []): Item[] => {
    for (const node of nodes) {
      node.row['_indent'] = level;
      into.push(node.row);
      if (isOpen(node)) visible(node.nodes ?? [], level + 1, into);
    }
    return into;
  };

  const box = document.createElement('div');
  box.className = 'lz-tree-tell';
  const [spoken, bar, problem] = [document.createElement('output'), document.createElement('div'), document.createElement('div')];
  spoken.className = 'lz-sr';
  bar.className = 'lz-work-bar';
  problem.setAttribute('role', 'alert');
  box.append(spoken, bar, problem);
  container.before(box);
  const button = (text: string, onPress: () => void) => {
    const made = document.createElement('button');
    Object.assign(made, { type: 'button', className: 'lz-btn lz-btn-sm', textContent: text });
    made.addEventListener('click', onPress);
    return made;
  };
  const tell = (text: string | null, again?: () => void) => {
    const had = problem.contains(document.activeElement);
    problem.replaceChildren();
    problem.className = text === null ? '' : 'lz-callout lz-callout-danger';
    if (text !== null) {
      const [words, title] = [document.createElement('div'), document.createElement('strong')];
      title.textContent = text;
      const close = () => tell(null);
      words.append(title, button(again ? say('again') : say('close'), () => { close(); again?.(); }));
      problem.append(words);
    }
    if (had) focusCell(grid);
  };

  const held = hold<Row>(list, { text: () => '', sortValue: options.sortValue }, {
    /* The list asked anew, such as after a change: the first level is new, and the open branches are asked for again while the old rows stay. */
    join({ Entities: rows = [], TotalCount: total = 0 }) {
      const isUsual = tree === usual;
      put(usual, null, rows);
      if (rows.length < total) void load(usual, null, rows);
      if (isUsual) know();
      else void find(lastSearch);
      return visible(tree.nodes, 0);
    },
    widen: rows => [...rows],
    /* Sorted within each branch. */
    arrange(rows) {
      const branches = childrenOf(rows, idOf, row => known.get(idOf(row))?.parent?.id);
      const next: Item[] = [];
      const add = (row: Item) => { next.push(row); branches.below(row).forEach(add); };
      branches.first.forEach(add);
      return next;
    },
  });
  Object.assign((list.view as { params?: object }).params ??= {}, { Branch: {} } satisfies TreeRequest);

  const activeId = () => { const at = grid.getActiveCell(); const row = at && view.getItem(at.row); return row ? idOf(row) : null; };
  /** To the row, or to the nearest one above it that is shown. */
  const goTo = (id: string | null, isFocused: boolean) => {
    const at = upFrom(known, id).map(one => view.getRowById(keys.get(one))).find(row => row !== undefined);
    if (at === undefined) return;
    if (byCell) {
      const cell = grid.getActiveCell()?.cell ?? grid.getColumns().findIndex(column => column.field === toggle);
      if (grid.getActiveCell()?.row !== at) {
        if (isFocused) grid.scrollRowIntoView(at);
        grid.setActiveCell(at, Math.max(0, cell));
      }
      if (isFocused) focusCell(grid);
    } else if (isFocused) container.querySelector<HTMLElement>(`.slick-row[data-row="${at}"] .s-TreeToggle[tabindex]`)?.focus();
  };
  const draw = () => {
    const at = document.activeElement;
    const isIn = at instanceof HTMLElement && at !== document.body && container.contains(at);
    const row = isIn && !byCell ? view.getItem(Number(at.closest<HTMLElement>('.slick-row')?.dataset['row'] ?? -1)) : undefined;
    const id = byCell ? activeId() : row ? idOf(row) : null;
    held.give(visible(tree.nodes, 0) as Row[]);
    describe();
    if (id !== null) goTo(id, isIn && !container.contains(document.activeElement));
  };

  /** Puts what a branch holds in its place. What is open further below stays, and is asked for again. */
  function put(at: Branches, id: string | null, rows: readonly object[]) {
    const old = knownNodes(at.nodes);
    const again: string[] = [];
    const nodes = rows.map(row => {
      const node = nodeOf(row);
      const was = old.get(node.id)?.node as Node | undefined;
      if (!was?.nodes || !node.more || !at.open.has(node.id)) return node;
      again.push(node.id);
      return { ...node, nodes: was.nodes };
    });
    at.nodes = id === null ? nodes : withBelow(at.nodes, id, nodes);
    for (const one of again) void load(at, one);
  }
  async function load(at: Branches, id: string | null, first: readonly object[] = []): Promise<boolean> {
    requests += 1;
    const request = requests;
    at.asked.set(id, request);
    const rows = [...first];
    let isDone = false;
    try {
      for (let isMore = true; isMore;) {
        // oxlint-disable-next-line no-await-in-loop -- each part begins where the one before it ended
        const { Entities: more = [], TotalCount: total = 0 } = await ask({ Branch: id === null ? {} : { Of: keys.get(id) }, Skip: rows.length, Take: PART });
        const there = new Set(rows.map(idOf));
        rows.push(...more.filter(row => !there.has(idOf(row))));
        isMore = more.length > 0 && rows.length < total;
      }
      isDone = true;
    } catch { /* It is told below. */ }
    /* Asked again in the meantime, or its row is gone. */
    if (at.asked.get(id) !== request) return false;
    at.asked.delete(id);
    if (id !== null && !knownNodes(at.nodes).has(id)) return false;
    if (isDone) put(at, id, rows);
    else if (id !== null && !(knownNodes(at.nodes).get(id)!.node as Node).nodes) at.open.delete(id);
    if (at !== tree) return isDone;
    know();
    draw();
    if (!isDone) tell(say('failed', id === null ? '' : nodeAt(id)!.text), () => { if (id === null) view.populate(); else show(id, true); });
    else if (id !== null && !rows.length) spoken.textContent = say('empty', nodeAt(id)!.text);
    return isDone;
  }
  const show = (id: string, isShown: boolean) => {
    const node = nodeAt(id);
    if (!node) return;
    if (isShown) tree.open.add(id);
    else tree.open.delete(id);
    if (isShown && !node.nodes && !isLoading(id)) void load(tree, id);
    draw();
  };

  async function find(search: string): Promise<{ shown: number; found: number } | null> {
    lastSearch = search.trim();
    searches += 1;
    const turn = searches;
    let next = usual;
    let counts = { shown: 0, found: 0 };
    if (lastSearch) {
      try {
        const { Entities: hits = [], TotalCount: found = hits.length } = await ask({ ContainsText: lastSearch, Take: MOST_FOUND });
        const { Entities: above = [] } = hits.length && turn === searches ? await ask({ Above: hits.map(row => (row as Item)[idName]) }) : {};
        const rows = [...new Map([...above, ...hits].map(row => [idOf(row), row])).values()];
        const branches = childrenOf(rows, idOf, row => { const parent = parentOf(row); return parent === null || parent === undefined ? null : String(parent); });
        next = newTree();
        const { open } = next;
        const nodeWith = (row: Row): Node => {
          const below = branches.below(row);
          if (!below.length) return nodeOf(row);
          open.add(idOf(row));
          return { ...nodeOf(row), nodes: below.map(nodeWith), isPart: true };
        };
        next.nodes = branches.first.map(nodeWith);
        counts = { shown: hits.length, found };
      } catch {
        if (turn === searches) tell(say('notFound'), () => { void find(search); });
        return null;
      }
    }
    if (turn !== searches) return null;
    setTaken(null);
    tree = next;
    know();
    draw();
    return counts;
  }

  /* Choosing. */
  const choose = async (id: string) => {
    const { row } = nodeAt(id)!;
    const isChosen = marks.get(id)!.share !== 'all';
    /* It was chosen with a branch above it, and the others there stay chosen. So all of them have to be known, also when a search shows only some. */
    const way = upFrom(known, id).toReversed();
    if (!isChosen && isWhole && tree !== usual)
      for (const one of way.slice(way.findIndex(at => chosen.has(at)), -1)) {
        if (chosen.has(id)) break;
        const there = knownNodes(usual.nodes).get(one)?.node;
        // oxlint-disable-next-line no-await-in-loop -- each level is in the one above it
        if (!there?.nodes && !(await load(usual, one))) { tell(say('failed', nodeAt(one)?.text ?? '')); return; }
      }
    const all = tree === usual ? known : knownNodes(usual.nodes);
    chosen = toggled(all.has(id) ? all : known, chosen, id, isChosen, isWhole);
    mark();
    draw();
    onChosen!([...chosen].map(one => keys.get(one)), { row: own(row), isChosen });
  };

  /* Moving. */
  const isOrdered = () => options.isOrdered === true && !(list.view as { sortBy?: string[] }).sortBy?.length;
  const mayMove = (id: string) => { const node = nodeAt(id); return Boolean(onMove) && saving === null && tree === usual && node !== undefined && (options.canMove?.(own(node.row)) ?? true); };
  const moveOf = (id: string, { parent, index }: TreePlace) => {
    const move = treeMove(tree.nodes, known, id, { parent, index: isOrdered() ? index : null });
    if (!move || (move.from.parent === parent ? !isOrdered() : !(options.canMoveTo?.(rowAt(id)!, rowAt(parent)) ?? true))) return null;
    return isOrdered() ? move : { ...move, to: { parent, index: null }, after: null, before: null };
  };
  const go = async (id: string, to: TreePlace) => {
    const move = moveOf(id, to);
    const { text, row } = nodeAt(id)!;
    setTaken(null);
    if (!move) { spoken.textContent = say('refused', text); return; }
    tell(null);
    const was = tree.nodes;
    const parent = move.to.parent;
    saving = id;
    if (parent !== null) tree.open.add(parent);
    describe();
    const place = parent === null ? say('topLevel') : nodeAt(parent)!.text;
    let answer: Row | string | void;
    try {
      answer = await onMove!({ row: own(row), parent: rowAt(parent), after: rowAt(move.after), before: rowAt(move.before) });
    } catch {
      answer = '';
    }
    saving = null;
    if (typeof answer === 'string') {
      tell(`${say('back', text)} ${answer}`.trim());
      /* Somebody else may have changed it, so the person sees how it is now. */
      if (answer) view.populate();
      else draw();
      return;
    }
    /* The list was read again in the meantime. */
    if (tree.nodes === was) {
      tree.nodes = moveNode(tree.nodes, move);
      if (answer) {
        const now = nodeOf(answer);
        const replaced = (nodes: readonly Node[]): Node[] => nodes.map(node => (node.id === id ? { ...node, text: now.text, more: now.more, row: now.row } : node.nodes ? { ...node, nodes: replaced(node.nodes) } : node));
        tree.nodes = replaced(tree.nodes);
      }
      know();
    }
    if (parent !== null && !nodeAt(parent)?.nodes) await load(tree, parent);
    else draw();
    spoken.textContent = say('moved', text, place);
  };
  const byKeys = (id: string, to: TreePlace) => { void go(id, to).then(() => goTo(id, true)); };
  function setTaken(id: string | null) {
    const had = bar.contains(document.activeElement);
    const was = taken;
    taken = id;
    bar.replaceChildren();
    if (id !== null) {
      const where = document.createElement('output');
      const top = button(say('top'), () => byKeys(id, { parent: null, index: null }));
      top.disabled = !moveOf(id, { parent: null, index: null });
      bar.append(where, top, button(say('cancel'), () => setTaken(null)));
      where.textContent = say('where', nodeAt(id)!.text);
      goTo(id, true);
    }
    describe();
    if (had && was !== null) goTo(was, true);
  }
  const menuOf = (row: object): MenuAction[] => {
    const id = idOf(row);
    if (!mayMove(id)) return [];
    const isRtl = isArabic(list.domNode);
    const { above, parent, ...ways } = stepsOf(tree.nodes, known, id);
    const entry = (text: string, icon: 'up' | 'down' | 'next' | 'back', shortcut: string, to: TreePlace | null): MenuAction => ({ text, icon, shortcut, disabled: !to || !moveOf(id, to), onSelect: () => byKeys(id, to!) });
    return [
      ...(isOrdered() ? [entry(say('up'), 'up', 'Alt ↑', ways.up), entry(say('down'), 'down', 'Alt ↓', ways.down)] : []),
      ...(isOrdered() && above ? [entry(say('in', above.text), 'next', isRtl ? 'Alt ←' : 'Alt →', ways.in)] : []),
      ...(parent ? [entry(say('out', parent.text), 'back', isRtl ? 'Alt →' : 'Alt ←', ways.out)] : []),
      { text: say('far'), icon: 'arrow', onSelect: () => setTaken(id) },
    ];
  };

  /* What a row shows. The grid draws it again whenever it comes into sight. */
  const column = (list as { allColumns?: ColumnWithFormat[] }).allColumns?.find(one => one.field === toggle || one.id === toggle);
  if (column) {
    const usually = column.format ?? (context => context.escape());
    column.format = context => {
      const content = usually(context);
      const node = context.item && nodeAt(idOf(context.item));
      if (!node) return content;
      const part = document.createDocumentFragment();
      const [indent, turn] = [document.createElement('span'), document.createElement('span')];
      indent.className = 's-TreeIndent';
      indent.style.setProperty('width', `${15 * Number(node.row['_indent'] ?? 0)}px`);
      turn.className = 's-TreeToggle';
      if (canOpen(node)) turn.classList.add(isOpen(node) ? 's-TreeCollapse' : 's-TreeExpand');
      if (isLoading(node.id) && !node.nodes) {
        turn.classList.add('lz-tree-busy');
        turn.innerHTML = SPIN;
      }
      part.append(indent, turn);
      if (onChosen) {
        const { share } = marks.get(node.id)!;
        const check = document.createElement('span');
        check.className = 'lz-work-box';
        check.dataset['share'] = share;
        for (const [name, value] of Object.entries({ role: 'checkbox', tabindex: byCell ? -1 : 0, 'aria-checked': share === 'some' ? 'mixed' : share === 'all', 'aria-label': say('choose', node.text) })) check.setAttribute(name, String(value));
        check.innerHTML = `<span>${share === 'all' ? CHECK : ''}</span>`;
        if (!byCell) check.addEventListener('keydown', press);
        part.append(check);
      }
      if (content instanceof window.Node) part.append(content);
      else if (context.enableHtmlRendering) part.append(document.createRange().createContextualFragment(content));
      else part.append(content);
      return part;
    };
  }
  const describe = describeTree(list, (row, item) => {
    const id = item && idOf(item);
    const isHeld = id !== undefined && (drag?.id === id || taken === id);
    const over = drag?.over?.id === id ? drag?.over : null;
    const isShut = id === undefined ? false : taken !== null ? id !== taken && !moveOf(taken, { parent: id, index: null }) : over && drag!.id !== id ? !moveOf(drag!.id, placeAt(known, over, isOpen, drag!.id)) : false;
    set(row, 'data-moving', isHeld ? 'true' : null);
    set(row, 'data-over', over && drag!.id !== id ? over.side : null);
    set(row, 'aria-disabled', isShut ? 'true' : null);
    set(row, 'aria-busy', id !== undefined && (saving === id || isLoading(id)) ? 'true' : null);
  });

  const idUnder = (at: Element | null) => { const row = at?.closest<HTMLElement>('.slick-row'); const item = row && view.getItem(Number(row.dataset['row'])); return item ? idOf(item) : null; };
  /* Before the grid and what stands in the cells: while a place is looked for, a press on a row means only that. */
  container.addEventListener('click', event => {
    const at = event.target as Element;
    const id = idUnder(at);
    if (id === null || !nodeAt(id)) return;
    if (at.closest('.s-TreeExpand, .s-TreeCollapse')) show(id, !isOpen(nodeAt(id)!));
    else if (at.closest('.lz-work-box')) void choose(id);
    else if (taken !== null) byKeys(taken, { parent: id, index: null });
    else return;
    event.stopPropagation();
    event.preventDefault();
  }, true);
  grid.onKeyDown.subscribe(event => {
    const key = event as unknown as KeyboardEvent & { originalEvent?: KeyboardEvent; stopImmediatePropagation(): void };
    const pressed = key.originalEvent ?? key;
    const id = activeId();
    if (id === null || !nodeAt(id) || grid.getEditorLock().isActive() || pressed.ctrlKey || pressed.metaKey || pressed.shiftKey) return;
    const isToggle = Boolean(grid.getActiveCellNode()?.querySelector('.s-TreeToggle'));
    if (taken !== null && pressed.key === 'Escape') setTaken(null);
    else if (taken !== null && pressed.key === 'Enter') byKeys(taken, { parent: id, index: null });
    else if (onChosen && isToggle && pressed.key === ' ' && pressed.target === grid.getActiveCellNode()) void choose(id);
    else if (pressed.altKey && pressed.key.startsWith('Arrow') && mayMove(id)) {
      const ways = stepsOf(tree.nodes, known, id);
      const isForward = (pressed.key === 'ArrowLeft') === isArabic(list.domNode);
      const way = pressed.key === 'ArrowUp' ? ways.up : pressed.key === 'ArrowDown' ? ways.down : isForward ? ways.in : ways.out;
      if (way && (isOrdered() || way === ways.out)) byKeys(id, way);
    } else return;
    pressed.preventDefault();
    key.stopImmediatePropagation();
  });

  if (onMove) {
    /* A finger that rests opens the menu of the row, which moves it too. */
    let isTouch = false;
    let timer = 0;
    container.addEventListener('pointerdown', event => { isTouch = event.pointerType === 'touch'; }, true);
    const body = grid.getCanvases()[0]!.closest<HTMLElement>('.slick-viewport')!;
    const end = dragItems<Over>(body, {
      item: 'data-row', ghost: 'lz-tree-ghost',
      mayDrag: row => { const item = view.getItem(Number(row)); return !isTouch && taken === null && item !== undefined && mayMove(idOf(item)); },
      placeAt: (x, y) => {
        const at = document.elementFromPoint(x, y);
        if (!at || !container.contains(at)) return null;
        const id = idUnder(at);
        if (id === null || !nodeAt(id)) return at.closest('.slick-viewport') ? { id: null, side: 'after' } : null;
        return { id, side: isOrdered() ? sideOf(at.closest('.slick-row')!, y) : 'inside' };
      },
      onStart: row => { drag = { id: idOf(view.getItem(Number(row))!), over: null }; describe(); },
      onOver: over => {
        drag!.over = over;
        clearTimeout(timer);
        const node = over?.id && over.side === 'inside' ? nodeAt(over.id) : undefined;
        if (node && node.id !== drag!.id && canOpen(node) && !isOpen(node)) timer = window.setTimeout(() => show(node.id, true), HOLD_MS);
        body.toggleAttribute('data-over', over?.id === null);
        describe();
      },
      onEnd: over => {
        const { id } = drag!;
        clearTimeout(timer);
        body.removeAttribute('data-over');
        const to = over && placeAt(known, over, isOpen, id);
        drag = null;
        describe();
        /* Where it was is no fault. */
        if (to && (moveOf(id, to) || over.id !== id)) void go(id, to);
      },
    });
    grid.onBeforeDestroy.subscribe(end);
  }

  return {
    find, menuOf,
    closeAll() { tree.open.clear(); draw(); },
    choose(next) {
      for (const key of next) keys.set(String(key), key);
      chosen = new Set(next.map(String));
      mark();
      draw();
    },
    get rows() { return [...knownNodes(usual.nodes).values()].map(({ node }) => own((node as Node).row)); },
  };
}

interface ColumnWithFormat {
  id?: string;
  field?: string;
  format?: (context: { item?: Item; readonly enableHtmlRendering: boolean; escape(): string }) => string | globalThis.Node;
}

