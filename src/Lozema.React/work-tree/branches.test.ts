import { expect, test } from 'vitest';
import { knownNodes, moveNode, shares, toggled, treeMove, withBelow, type TreePlace, type WorkNode } from './branches';

/* a: a1, a2 (a2x) · b: more · c */
const tree: WorkNode[] = [
  { id: 'a', text: 'A', nodes: [{ id: 'a1', text: 'A1' }, { id: 'a2', text: 'A2', nodes: [{ id: 'a2x', text: 'A2X' }] }] },
  { id: 'b', text: 'B', more: true },
  { id: 'c', text: 'C' },
];
const drawn = (nodes: readonly WorkNode[]): string => nodes.map(node => (node.nodes ? `${node.id}(${drawn(node.nodes)})` : node.id)).join(' ');
const move = (id: string, to: TreePlace) => treeMove(tree, knownNodes(tree), id, to);
const after = (id: string, to: TreePlace) => drawn(moveNode(tree, move(id, to)!));

test('a node goes among others, into a branch, out of it and into a node that had nothing', () => {
  expect(move('a1', { parent: 'a', index: 1 })).toEqual({ id: 'a1', from: { parent: 'a', index: 0 }, to: { parent: 'a', index: 1 }, after: 'a2', before: null });
  expect(after('a1', { parent: 'a', index: 1 })).toBe('a(a2(a2x) a1) b c');
  expect(after('c', { parent: 'a2', index: 0 })).toBe('a(a1 a2(c a2x)) b');
  expect(after('a2', { parent: null, index: null })).toBe('a(a1) b c a2(a2x)');
  expect(after('a2x', { parent: 'c', index: null })).toBe('a(a1 a2()) b c(a2x)');
});

test('nothing goes into itself or below itself, and staying is no move', () => {
  for (const parent of ['a', 'a2', 'a2x']) expect(move('a', { parent, index: null })).toBeNull();
  expect(move('a1', { parent: 'a', index: 0 })).toBeNull();
  expect(move('c', { parent: null, index: null })).toBeNull();
  expect(move('gone', { parent: null, index: 0 })).toBeNull();
  expect(move('c', { parent: 'gone', index: 0 })).toBeNull();
});

test('in a branch that is not loaded the server says where it stands', () => {
  const into = move('c', { parent: 'b', index: null })!;
  expect(into).toMatchObject({ to: { parent: 'b', index: null }, after: null, before: null });
  const next = moveNode(tree, into);
  expect(drawn(next)).toBe('a(a1 a2(a2x)) b');
  expect(drawn(withBelow(next, 'b', [{ id: 'b1', text: 'B1' }, { id: 'c', text: 'C' }]))).toBe('a(a1 a2(a2x)) b(b1 c)');
});

test('neighbours decide where it lands when the tree has changed meanwhile', () => {
  const made = move('c', { parent: 'a', index: 1 })!;
  const changed: WorkNode[] = [{ id: 'a', text: 'A', nodes: [{ id: 'new', text: 'New' }, ...tree[0]!.nodes!] }, tree[1]!, tree[2]!];
  expect(drawn(moveNode(changed, made))).toBe('a(new a1 c a2(a2x)) b');
  expect(moveNode(tree, { ...made, id: 'gone' })).toEqual(tree);
});

const look = (nodes: readonly WorkNode[], chosen: string[], isWhole: boolean) => Object.fromEntries([...shares(nodes, new Set(chosen), isWhole)].map(([id, { share, hasSome }]) => [id, hasSome && share === 'none' ? 'dot' : share]));

test('a branch shows whether all or some below it are chosen', () => {
  expect(look(tree, ['a2x'], true)).toEqual({ a: 'some', a1: 'none', a2: 'all', a2x: 'all', b: 'none', c: 'none' });
  expect(look(tree, ['a'], true)).toMatchObject({ a: 'all', a1: 'all', a2: 'all', a2x: 'all' });
  expect(look(tree, ['a1', 'a2'], true)).toMatchObject({ a: 'all' });
  expect(look(tree, ['a2x'], false)).toMatchObject({ a: 'dot', a2: 'dot', a2x: 'all', a1: 'none' });
  expect(look(tree, ['a'], false)).toMatchObject({ a: 'all', a1: 'none' });
});
test('also when what is chosen is not loaded', () => {
  const nodes = tree.map(node => (node.id === 'b' ? { ...node, someChosen: true } : node));
  expect(look(nodes, ['b1'], true)).toMatchObject({ b: 'some' });
  expect(look(nodes, ['b1'], false)).toMatchObject({ b: 'dot' });
  expect(look(nodes, ['b'], true)).toMatchObject({ b: 'all' });
});

const press = (chosen: string[], id: string, isOn: boolean, isWhole = true) => [...toggled(knownNodes(tree), new Set(chosen), id, isOn, isWhole)].toSorted();
test('a branch takes the place of what is in it, and one of them can be taken out again', () => {
  expect(press(['a1', 'a2x'], 'a', true)).toEqual(['a']);
  expect(press(['a', 'c'], 'a2x', false)).toEqual(['a1', 'c']);
  expect(press(['a'], 'a1', false)).toEqual(['a2']);
  expect(press(['a1', 'a2'], 'a', false)).toEqual([]);
  expect(press(['a1'], 'a', true, false)).toEqual(['a', 'a1']);
  expect(press(['a', 'a1'], 'a', false, false)).toEqual(['a1']);
});
