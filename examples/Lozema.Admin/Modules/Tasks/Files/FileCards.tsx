/** @jsxImportSource react */
import { Badge, Icon, IconButton } from '@lozema/react';
import type { ReactNode } from 'react';
import { momentText } from '../../Shared/page.tsx';
import { addressOf, MB, sizeText, text, type TaskFile } from './files.ts';

/* A larger picture is only shown when somebody opens it: the list would load all of it. */
const LARGEST_SHOWN = 2 * MB;

/** Files with their picture, size and sender. */
export function FileCards({ files, onRemove, also }: { files: readonly TaskFile[]; onRemove?: ((file: TaskFile) => void) | undefined; also?: ((file: TaskFile) => ReactNode) | undefined }) {
  return (
    <ul className="task-files">
      {files.map(file => {
        const address = addressOf(file);
        const isGone = Boolean(file.RemovedDate);
        return (
          <li key={file.FileId} data-file={file.FileId}>
            {!isGone && file.CanShow && file.ContentType.startsWith('image/') && file.Size <= LARGEST_SHOWN ? <img src={`${address}/view`} alt="" loading="lazy" /> : <Icon name={file.ContentType.startsWith('image/') ? 'image' : 'file'} />}
            <div>
              {isGone ? <s><bdi>{file.Name}</bdi></s> : file.CanShow ? <a href={`${address}/view`} target="_blank" rel="noreferrer"><bdi>{file.Name}</bdi><span className="lz-sr"> {text('NewWindow')}</span></a> : <a href={address} download><bdi>{file.Name}</bdi></a>}
              <p className="task-facts">
                <span>{sizeText(file.Size)}</span><bdi>{file.SenderName}</bdi><span className="lz-num lz-ltr">{momentText(file.InsertDate)}</span>
                {file.IsInternal ? <Badge tone="warning" icon="lock">{text('Internal')}</Badge> : null}
                {isGone ? <span>{file.RemoverName ? text('RemovedBy', file.RemoverName) : text('Removed')} <span className="lz-num lz-ltr">{momentText(file.RemovedDate!)}</span></span> : null}
                {also?.(file)}
              </p>
            </div>
            {isGone ? null : <a className="lz-btn lz-btn-quiet lz-btn-icon" href={address} download aria-label={text('Download', file.Name)} title={text('Download', file.Name)}><Icon name="download" /></a>}
            {!isGone && file.MayRemove && onRemove ? <IconButton icon="trash" variant="quiet" label={text('RemoveOne', file.Name)} onClick={() => onRemove(file)} /> : null}
          </li>
        );
      })}
    </ul>
  );
}
