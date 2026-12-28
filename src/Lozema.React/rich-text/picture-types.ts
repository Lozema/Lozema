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
  /** The editor of Tiptap. Its type is not named, because these types are part of the package and Tiptap is not. */
  editor: unknown;
  control: RefObject<PictureControl | null>;
}
/** Made by `textPictures` of `@lozema/react/rich-text-pictures`. */
export interface TextPictures {
  Panel: ComponentType<PicturePanelProps>;
  options: TextPictureOptions;
}
