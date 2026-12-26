import { arrowStep, isRtl } from '@lozema/core';
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { announce } from '../../index';
import { above, below, canOpen, nodeRows, rowByLetters, type NodeRow, type TreeNode } from './nodes';

const LETTERS_MS = 600;

/** What every tree does: opening and loading branches, the arrow keys and typing ahead. The rows carry `data-id`. */
export function useNodes({ nodes, selected, startOpen = [], onLoad, failedText }: { nodes: readonly TreeNode[]; selected: string | null; startOpen?: readonly string[] | undefined; onLoad: ((node: TreeNode) => Promise<readonly TreeNode[] | void>) | undefined; failedText: string }) {
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ letters: '', at: 0 });
  /** A row that gets the focus as soon as it is drawn. */
  const wanted = useRef<string | null>(null);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([...startOpen, ...(selected === null ? [] : above(nodes, selected) ?? [])]));
  const [loaded, setLoaded] = useState<Readonly<Record<string, readonly TreeNode[]>>>({});
  const [loading, setLoading] = useState<ReadonlySet<string>>(new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const [active, setActive] = useState(selected);
  const rows = useMemo(() => nodeRows(nodes, open, loaded), [nodes, open, loaded]);
  const entry = rows.some(row => row.node.id === active) ? active : (rows[0]?.node.id ?? null);

  const focus = (id: string) => {
    const element = [...(list.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find(one => one.dataset['id'] === id);
    wanted.current = element ? null : id;
    element?.focus();
  };
  useLayoutEffect(() => { if (wanted.current !== null) focus(wanted.current); });

  const change = (id: string, isIn: boolean) => (now: ReadonlySet<string>) => new Set(isIn ? [...now, id] : [...now].filter(other => other !== id));
  const isOpen = (node: TreeNode) => open.has(node.id) && below(node, loaded).length > 0;
  const load = async (node: TreeNode) => {
    if (!onLoad || loading.has(node.id)) return;
    setLoading(change(node.id, true));
    setFailed(change(node.id, false));
    try {
      const found = await onLoad(node);
      if (found) setLoaded(now => ({ ...now, [node.id]: found }));
      setOpen(change(node.id, true));
    } catch {
      setFailed(change(node.id, true));
      announce(`${node.text}: ${failedText}`);
    } finally {
      setLoading(change(node.id, false));
    }
  };
  const show = (node: TreeNode, isShown: boolean) => {
    if (isShown && !below(node, loaded).length) void load(node);
    else setOpen(change(node.id, isShown));
  };
  const go = (row: NodeRow | undefined) => {
    if (!row) return;
    setActive(row.node.id);
    focus(row.node.id);
  };
  const jump = (key: string, at: number) => {
    const now = performance.now();
    typed.current = { letters: now - typed.current.at < LETTERS_MS ? typed.current.letters + key : key, at: now };
    go(rowByLetters(rows, at, typed.current.letters));
  };
  /** The keys of one row. Enter and the space bar press it. */
  const keys = (event: KeyboardEvent<HTMLElement>, row: NodeRow, onPress: (node: TreeNode) => void) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const at = rows.indexOf(row);
    const { node } = row;
    const step = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    if (event.key === 'ArrowDown') go(rows[at + 1]);
    else if (event.key === 'ArrowUp') go(rows[at - 1]);
    else if (event.key === 'Home') go(rows[0]);
    else if (event.key === 'End') go(rows.at(-1));
    else if (event.key === 'Enter' || event.key === ' ') onPress(node);
    /* Forward opens and then goes in, back closes and then goes out. */
    else if (step === 1 && isOpen(node)) go(rows[at + 1]);
    else if (step === 1) {
      if (canOpen(node, loaded)) show(node, true);
    } else if (step === -1 && isOpen(node)) show(node, false);
    else if (step === -1) go(rows.find(other => other.node.id === row.parent));
    /* Opens all beside it. Those that are not here yet are not asked for all at once. */
    else if (event.key === '*') setOpen(new Set([...open, ...rows.filter(other => other.parent === row.parent && below(other.node, loaded).length).map(other => other.node.id)]));
    else if (event.key.length === 1) jump(event.key, at);
    else return;
    event.preventDefault();
  };
  return { list, rows, entry, loading, failed, setActive, setOpen, isOpen, canOpen: (node: TreeNode) => canOpen(node, loaded), show, go, focus, keys };
}
