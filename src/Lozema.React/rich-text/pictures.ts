import { Node } from '@tiptap/core';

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
});
