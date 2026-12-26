import { Node, type Editor } from '@tiptap/core';
import type { ComponentType, RefObject } from 'react';

export type PictureSize = 'small' | 'medium' | 'large' | 'full';
export type PicturePlace = 'start' | 'center' | 'end';
export interface PictureFacts {
  src: string;
  /** Empty for decoration. */
  alt: string;
  size: PictureSize;
  place: PicturePlace;
}

export interface TextPictureOptions {
  /** Sends one file. The answer is the address of the picture: a path of this site, such as `/files/…/content`. An `Error` with a message for people is shown beside it. */
  upload: (file: File, tools: { signal: AbortSignal; onProgress: (part: number) => void }) => Promise<string>;
  /** As in the `accept` of a file input. The server checks the kind again, by the content. */
  accept?: string | undefined;
  /** In bytes. */
  maxSize?: number | undefined;
  /** How many pictures are not in the text yet, because they are being sent or have no description. The page can hold its save button until it is 0. */
  onWaiting?: ((count: number) => void) | undefined;
}
/** What the editor asks of the part for pictures. */
export interface PictureControl {
  /** Takes the pictures of a paste or a drop. `false` leaves it to the editor. */
  take: (data: DataTransfer | null, at: number | null) => boolean;
  /** Chooses a file, or goes to the picture that is selected. */
  open: () => void;
  /** Another text came, so nothing of this one may get into it. */
  stop: () => void;
}
export interface PicturePanelProps extends TextPictureOptions {
  editor: Editor;
  control: RefObject<PictureControl | null>;
}
/** Made by `textPictures` of `@lozema/react/rich-text-pictures`. */
export interface TextPictures {
  Panel: ComponentType<PicturePanelProps>;
  options: TextPictureOptions;
}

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
