/** @jsxImportSource react */
import { Icon, Spinner } from '../../index';
import type { TreeNode } from './nodes';
import { useNodes } from './useNodes';
import { useWords } from './words';

export interface TreeViewProps {
  /** What the tree holds: "Categories". */
  label: string;
  nodes: readonly TreeNode[];
  selected: string | null;
  onSelect: (id: string, node: TreeNode) => void;
  /** Brings what is below a node with `more`. It runs once for each, and again after it failed. */
  onLoad?: ((node: TreeNode) => Promise<readonly TreeNode[]>) | undefined;
}

/** Browses a hierarchy, such as folders or categories. To fill a field with one of its items use `TreeSelect`. */
export function TreeView({ label, nodes, selected, onSelect, onLoad }: TreeViewProps) {
  const words = useWords();
  const { list, rows, entry, loading, failed, setActive, isOpen: isShown, canOpen, show, keys } = useNodes({ nodes, selected, onLoad, failedText: words.failed });
  return (
    // oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- one of its rows takes the focus
    <div ref={list} role="tree" className="lz-nodes" aria-label={label}>
      {rows.map(row => {
        const { node, level, position, size } = row;
        const hasBelow = canOpen(node);
        const isOpen = isShown(node);
        const isLoading = loading.has(node.id);
        return (
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- see onKeyDown, which the rule does not follow
          <div key={node.id} role="treeitem" data-id={node.id} tabIndex={node.id === entry ? 0 : -1} aria-level={level} aria-posinset={position} aria-setsize={size} aria-expanded={hasBelow ? isOpen : undefined} aria-selected={node.id === selected} aria-busy={isLoading || undefined}
            className="lz-item lz-node" style={{ '--lz-value': level - 1 }}
            onFocus={() => setActive(node.id)}
            onKeyDown={event => keys(event, row, () => onSelect(node.id, node))}
            onClick={() => onSelect(node.id, node)}
          >
            {isLoading ? <span className="lz-node-toggle"><Spinner label={words.loading} /></span> : hasBelow ? (
              /* Only for the pointer: the arrow keys do the same, and the row says whether it is open. */
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- see above
              <span className="lz-node-toggle lz-node-turn" aria-hidden="true" onClick={event => {
                event.stopPropagation();
                show(node, !isOpen);
              }}><Icon name="next" /></span>
            ) : <span className="lz-node-toggle" />}
            {node.icon ? <Icon name={node.icon} /> : null}
            <bdi className="lz-clip">{node.text}</bdi>
            {failed.has(node.id) ? (
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the arrow key that opens tries again too
              <span className="lz-item-end lz-node-failed" onClick={event => {
                event.stopPropagation();
                show(node, true);
              }}><Icon name="alert" /> {words.failed}</span>
            ) : node.note ? <span className="lz-item-end lz-muted"><bdi className="lz-num">{node.note}</bdi></span> : null}
          </div>
        );
      })}
    </div>
  );
}
