import type { TreeNode } from '../advanced-data/records/nodes';

export interface TreePlace {
  /** The node above it, or null at the top level. */
  parent: string | null;
  /** Its place among the others there, or null at the end of a branch that is not loaded yet. */
  index: number | null;
}
export interface TreeMove {
  id: string;
  from: TreePlace;
  to: TreePlace;
  /** Its neighbours in the new place. Null at an end. Better for a server than a number, because others move nodes too. */
  after: string | null;
  before: string | null;
}
/** What the box of a node shows. */
export type Share = 'all' | 'some' | 'none';
export interface WorkNode extends TreeNode {
  nodes?: readonly WorkNode[] | undefined;
  /** Something below it is chosen that is not loaded yet. The server knows. */
  someChosen?: boolean | undefined;
  /** `nodes` holds only some of what is below it, such as what a search found. Then those alone never make it chosen as a whole. */
  isPart?: boolean | undefined;
}

const isUnread = (node: WorkNode) => node.more === true && !node.nodes;

export interface Known {
  node: WorkNode;
  parent: WorkNode | null;
  index: number;
}
/** Every node that is loaded, by its id. */
export function knownNodes(nodes: readonly WorkNode[]): ReadonlyMap<string, Known> {
  const all = new Map<string, Known>();
  const add = (list: readonly WorkNode[], parent: WorkNode | null) => list.forEach((node, index) => { all.set(node.id, { node, parent, index }); add(node.nodes ?? [], node); });
  add(nodes, null);
  return all;
}
/** The ids from the node itself up to the top. */
export const upFrom = (known: ReadonlyMap<string, Known>, id: string | null): string[] => {
  const path: string[] = [];
  for (let at = id === null ? undefined : known.get(id); at; at = at.parent ? known.get(at.parent.id) : undefined) path.push(at.node.id);
  return path;
};
const idsBelow = (node: WorkNode): string[] => (node.nodes ?? []).flatMap(one => [one.id, ...idsBelow(one)]);

/** The whole move, or null when it would stay where it is or land in itself. */
export function treeMove(nodes: readonly WorkNode[], known: ReadonlyMap<string, Known>, id: string, to: TreePlace): TreeMove | null {
  const was = known.get(id);
  const parent = to.parent === null ? null : known.get(to.parent)?.node;
  if (!was || parent === undefined || upFrom(known, to.parent).includes(id)) return null;
  const from = { parent: was.parent?.id ?? null, index: was.index };
  if (parent && isUnread(parent)) return { id, from, to: { parent: parent.id, index: null }, after: null, before: null };
  const others = (parent ? (parent.nodes ?? []) : nodes).filter(one => one.id !== id);
  const index = Math.max(0, Math.min(to.index ?? others.length, others.length));
  if (from.parent === to.parent && from.index === index) return null;
  return { id, from, to: { parent: to.parent, index }, after: others[index - 1]?.id ?? null, before: others[index]?.id ?? null };
}

/** Where a node goes with one step, for the keys and the menu. Null where there is no such step. */
export function stepsOf(nodes: readonly WorkNode[], known: ReadonlyMap<string, Known>, id: string) {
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
}
export type Side = 'before' | 'inside' | 'after';
/** What something is held over. Without an id it is the free space below all rows. */
export interface Over {
  id: string | null;
  side: Side;
}
/** The middle of a row means inside. */
export const sideOf = (row: Element, y: number): Side => {
  const { top, height } = row.getBoundingClientRect();
  const part = (y - top) / height;
  return part < 0.3 ? 'before' : part > 0.7 ? 'after' : 'inside';
};
/** The place that this means for the node that is held. */
export function placeAt(known: ReadonlyMap<string, Known>, { id, side }: Over, isOpen: (node: WorkNode) => boolean, heldId: string | undefined): TreePlace {
  if (id === null) return { parent: null, index: null };
  const { node, parent, index } = known.get(id)!;
  if (side === 'inside') return { parent: id, index: null };
  /* Below an open branch its first node follows. */
  if (side === 'after' && isOpen(node)) return { parent: id, index: 0 };
  const held = heldId === undefined ? undefined : known.get(heldId);
  /* The one that is held does not count. */
  const gone = held && held.parent?.id === parent?.id && held.index < index ? 1 : 0;
  return { parent: parent?.id ?? null, index: index - gone + (side === 'after' ? 1 : 0) };
}

const mapped = <Node extends WorkNode>(nodes: readonly Node[], id: string, change: (node: Node) => Node): Node[] =>
  nodes.map(node => (node.id === id ? change(node) : node.nodes ? { ...node, nodes: mapped(node.nodes as readonly Node[], id, change) } : node));
/** The tree with what a branch holds, once it was loaded. */
export const withBelow = <Node extends WorkNode>(nodes: readonly Node[], id: string, found: readonly Node[]): Node[] => mapped(nodes, id, node => ({ ...node, nodes: found }));

/** The tree after a move, for the page that holds it. In a branch that is not loaded the node is only taken away: opening the branch brings it. */
export function moveNode<Node extends WorkNode>(nodes: readonly Node[], { id, to, after, before }: TreeMove): Node[] {
  let taken: Node | undefined;
  const without = (list: readonly Node[]): Node[] => list.filter(node => { if (node.id === id) taken = node; return node.id !== id; }).map(node => (node.nodes ? { ...node, nodes: without(node.nodes as readonly Node[]) } : node));
  const rest = without(nodes);
  if (!taken) return [...nodes];
  const put = (list: readonly Node[]) => {
    const at = (one: string | null) => (one === null ? -1 : list.findIndex(node => node.id === one));
    const [next, last] = [at(before), at(after)];
    return list.toSpliced(next >= 0 ? next : last >= 0 ? last + 1 : list.length, 0, taken!);
  };
  return to.parent === null ? put(rest) : mapped(rest, to.parent, node => (isUnread(node) ? node : { ...node, nodes: put((node.nodes ?? []) as readonly Node[]) }));
}

/** What each box shows. With `isWhole`, a chosen node stands for all below it. */
export function shares(nodes: readonly WorkNode[], chosen: ReadonlySet<string>, isWhole: boolean): ReadonlyMap<string, { share: Share; hasSome: boolean }> {
  const all = new Map<string, { share: Share; hasSome: boolean }>();
  const read = (node: WorkNode, isBelowChosen: boolean): boolean => {
    const isOn = isBelowChosen || chosen.has(node.id);
    const inside = (node.nodes ?? []).map(one => read(one, isWhole && isOn));
    const hasSome = inside.includes(true) || (!node.nodes && node.someChosen === true);
    const isFull = isOn || (isWhole && inside.length > 0 && !node.isPart && node.nodes!.every(one => all.get(one.id)!.share === 'all'));
    all.set(node.id, { share: isFull ? 'all' : isWhole && hasSome ? 'some' : 'none', hasSome: hasSome && !isFull });
    return isOn || hasSome;
  };
  for (const node of nodes) read(node, false);
  return all;
}
/** What is chosen after a press on one box. With `isWhole` the list stays short: a branch in place of all that is in it. */
export function toggled(known: ReadonlyMap<string, Known>, chosen: ReadonlySet<string>, id: string, isOn: boolean, isWhole: boolean): Set<string> {
  const next = new Set(chosen);
  if (isWhole) for (const one of idsBelow(known.get(id)!.node)) next.delete(one);
  if (isOn) return next.add(id);
  next.delete(id);
  if (!isWhole) return next;
  /* It was chosen with a branch above it. The branch goes, and all beside the way down to this one stay. */
  const path = upFrom(known, id);
  const top = path.findLastIndex(one => chosen.has(one));
  for (let at = top; at > 0; at--) {
    next.delete(path[at]!);
    for (const one of known.get(path[at]!)!.node.nodes ?? []) if (one.id !== path[at - 1]) next.add(one.id);
  }
  return next;
}
