import type { Editor } from '@tiptap/core';
import { useEffect, useRef, useState } from 'react';
import type { PictureFacts, TextPictureOptions } from '../rich-text/picture-types';

/** A picture on its way into the text. It stands beside the text until it has an address and a description. */
export interface WaitingPicture extends PictureFacts {
  id: number;
  file: File;
  state: 'sending' | 'done' | 'failed' | 'refused';
  progress: number;
  error?: string | undefined;
  /** Shown before the server has it. */
  preview: string | null;
  isDecoration: boolean;
}
let lastId = 0;

/** Sends pictures and remembers where each one belongs, while people write on in the text. */
export const useWaiting = (editor: Editor, upload: TextPictureOptions['upload'], failedText: string, onWaiting: TextPictureOptions['onWaiting']) => {
  const [waiting, setWaiting] = useState<readonly WaitingPicture[]>([]);
  /* The newest list, functions and places, for answers that arrive later. */
  const current = useRef(waiting);
  const newest = useRef({ upload, onWaiting });
  const running = useRef(new Map<number, AbortController>());
  const places = useRef(new Map<number, number>());
  useEffect(() => {
    newest.current = { upload, onWaiting };
  });
  const put = (next: readonly WaitingPicture[]) => {
    const isOther = next.length !== current.current.length;
    current.current = next;
    setWaiting(next);
    if (isOther) newest.current.onWaiting?.(next.length);
  };
  const patch = (id: number, change: Partial<WaitingPicture>) => put(current.current.map(one => (one.id === id ? { ...one, ...change } : one)));

  const send = async (id: number, file: File) => {
    const control = new AbortController();
    running.current.set(id, control);
    patch(id, { state: 'sending', progress: 0, error: undefined });
    try {
      const src = await newest.current.upload(file, { signal: control.signal, onProgress: part => {
        if (!control.signal.aborted) patch(id, { progress: Math.max(0, Math.min(1, part)) });
      } });
      if (control.signal.aborted) return;
      if (/^\/(?!\/)/.test(src)) patch(id, { state: 'done', progress: 1, src });
      else {
        console.error(`"${src}" is not the address of a picture for a text. \`upload\` has to give a path of this site, such as "/files/…/content".`);
        patch(id, { state: 'failed', error: failedText });
      }
    } catch (error) {
      if (!control.signal.aborted) patch(id, { state: 'failed', error: error instanceof Error && error.message ? error.message : failedText });
    }
  };
  const remove = (id: number) => {
    running.current.get(id)?.abort();
    running.current.delete(id);
    places.current.delete(id);
    const preview = current.current.find(one => one.id === id)?.preview;
    if (preview) URL.revokeObjectURL(preview);
    put(current.current.filter(one => one.id !== id));
  };
  /** Files with an error are shown with it and not sent. */
  const add = (files: readonly { file: File; error: string | null }[], at: number) => {
    const added = files.map(({ file, error }): WaitingPicture => ({ id: ++lastId, file, state: error ? 'refused' : 'sending', progress: 0, error: error ?? undefined, preview: error ? null : URL.createObjectURL(file), src: '', alt: '', isDecoration: false, size: 'medium', place: 'center' }));
    for (const { id } of added) places.current.set(id, at);
    put([...current.current, ...added]);
    for (const { id, file, state } of added) if (state === 'sending') void send(id, file);
  };
  const stop = () => {
    for (const { id } of current.current) remove(id);
  };
  useEffect(() => {
    const follow = ({ transaction }: { transaction: { mapping: { map: (at: number) => number } } }) => {
      for (const [id, at] of places.current) places.current.set(id, transaction.mapping.map(at));
    };
    editor.on('transaction', follow);
    return () => {
      editor.off('transaction', follow);
    };
  }, [editor]);
  /** The others with the same place come behind the one that was put into the text there. */
  const putBehind = (id: number, end: number) => {
    const at = places.current.get(id);
    for (const [other, place] of places.current) if (place === at) places.current.set(other, end);
  };
  /* Leaving the page stops what is still being sent. The page is not told: it is going away as well. */
  useEffect(() => {
    const all = running.current;
    return () => {
      for (const control of all.values()) control.abort();
      for (const { preview } of current.current) if (preview) URL.revokeObjectURL(preview);
      current.current = [];
    };
  }, []);
  return { waiting, add, patch, remove, stop, again: (one: WaitingPicture) => void send(one.id, one.file), placeOf: (id: number) => places.current.get(id), putBehind };
};
