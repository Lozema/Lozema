/** @jsxImportSource react */
import { Callout, Skeleton } from '@lozema/react';
import { ImageManager } from '@lozema/react/image-manager';
import { getCookie, resolveUrl, stringFormat, type ListResponse, type ServiceError, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ask, Refusal, say } from '../../Shared/page.tsx';
import { KINDS, LARGEST_FILE, MOST, redraw, type Picture } from './pictures.ts';

/** Sends one file and says how far it is, which the calls of the framework cannot. */
export const send = (productId: number, file: Blob, name: string, { signal, onProgress }: { signal: AbortSignal; onProgress: (part: number) => void }, failed: string) =>
  new Promise<Picture>((done, fail) => {
    const request = new XMLHttpRequest();
    const form = new FormData();
    form.append('file', file, name);
    request.open('POST', resolveUrl(`~/Services/Sales/ProductPicture/Add?productId=${productId}`));
    request.setRequestHeader('X-CSRF-TOKEN', String(getCookie('CSRF-TOKEN') ?? ''));
    request.setRequestHeader('Accept', 'application/json');
    request.responseType = 'json';
    request.upload.addEventListener('progress', event => { if (event.lengthComputable) onProgress(event.loaded / event.total); });
    request.addEventListener('load', () => {
      const answer = request.response as (ServiceResponse & { Picture?: Picture; Error?: ServiceError }) | null;
      if (request.status === 200 && answer?.Picture) done(answer.Picture);
      else fail(new Refusal(answer?.Error?.Message ?? failed, answer?.Error?.Code));
    });
    request.addEventListener('error', () => fail(new Error(failed)));
    request.addEventListener('abort', () => fail(new DOMException('Stopped', 'AbortError')));
    signal.addEventListener('abort', () => request.abort());
    request.send(form);
  });

const shown = (productId: number, { PictureId, Name, Size, Width, Height }: Picture) =>
  ({ id: String(PictureId), url: resolveUrl(`~/products/${productId}/pictures/${PictureId}`), name: Name, size: Size, width: Width, height: Height });

/** The pictures of a saved product, the main one first. Every change is stored at once, not with the form. */
export function ProductPictures({ productId, name }: { productId: number; name: string }) {
  const [pictures, setPictures] = useState<readonly Picture[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    ask<ListResponse<Picture>>('Sales/ProductPicture/List', { ProductId: productId }).then(({ Entities }) => setPictures(Entities ?? []), (error: Error) => setProblem(error.message));
  }, [productId]);

  /* Drawn before the promise is done, or the manager would show the old list for a moment. */
  const put = (next: (now: readonly Picture[]) => readonly Picture[]) => flushSync(() => setPictures(now => next(now ?? [])));

  if (problem) return <Callout tone="danger" title={say('Site.Products.NoPictures')} announce>{problem}</Callout>;
  if (!pictures) return <Skeleton />;
  return (
    <ImageManager
      label={stringFormat(say('Site.Products.PicturesOf'), name)}
      images={pictures.map(picture => shown(productId, picture))}
      accept={KINDS}
      maxSize={LARGEST_FILE}
      maxImages={MOST}
      onAdd={async (file, tools) => {
        const small = await redraw(file);
        if (!small) throw new Error(say('Site.Sales.NotAPicture'));
        const added = await send(productId, small, file.name, tools, say('Site.Products.NotSent'));
        put(now => [...now, added]);
      }}
      onMove={async ids => {
        await ask('Sales/ProductPicture/Arrange', { ProductId: productId, PictureIds: ids.map(Number) });
        put(now => ids.flatMap(id => now.find(picture => String(picture.PictureId) === id) ?? []));
      }}
      onRemove={async ids => {
        await ask('Sales/ProductPicture/Delete', { ProductId: productId, PictureIds: ids.map(Number) });
        put(now => now.filter(picture => !ids.includes(String(picture.PictureId))));
      }}
    />
  );
}
