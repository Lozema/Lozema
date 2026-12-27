import { Node } from '@tiptap/core';
import { Selection, type NodeSelection } from '@tiptap/pm/state';

const choice = <Value extends string>(name: string, values: readonly Value[], usual: Value) => ({
  default: usual,
  parseHTML: (element: HTMLElement) => values.find(value => value === element.getAttribute(name)) ?? usual,
  renderHTML: (all: Record<string, unknown>) => ({ [name]: all[name.slice(5)] }),
});

/* Known to every editor, so that an editor without pictures of its own does not lose those of a text. A picture from another
   site, `data:` and one without a description are left out here and on the server. */
export const Picture = Node.create({
  name: 'picture', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ src: { default: '' }, alt: { default: '' }, size: choice('data-size', ['small', 'medium', 'large', 'full'], 'medium'), place: choice('data-place', ['start', 'center', 'end'], 'center') }),
  parseHTML: () => [{ tag: 'img[src^="/"][alt]:not([src^="//"])' }],
  renderHTML: ({ HTMLAttributes }) => ['img', HTMLAttributes],
  addKeyboardShortcuts() {
    return {
      /* Safari knows no place for the cursor at the end of Arabic text. The editor then expects one more line below, and the arrow would pass the picture. */
      ArrowDown: ({ editor: { state, commands } }) => {
        const { $head, empty } = state.selection;
        if (!empty || $head.parentOffset < $head.parent.content.size) return false;
        const next = Selection.findFrom(state.doc.resolve($head.after()), 1) as Partial<NodeSelection> | null;
        return next?.node?.type === this.type && commands.setNodeSelection(next.from!);
      },
    };
  },
});
