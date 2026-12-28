/** @jsxImportSource react */
import { Button, Callout, CloseButton, ConfirmDialog, Dialog, Field, IconButton, TextInput } from '@lozema/react';
import { useState } from 'react';
import { number } from '../parts.tsx';
import { stepped } from './form.ts';
import { text } from './marks.tsx';
import { folders as store, type Folder } from './projects.ts';

/** Order among the projects. Each change is stored at once. */
export default function FolderDialog({ folders, onChanged, onClose }: { folders: readonly Folder[]; onChanged: (folders: Folder[]) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [edited, setEdited] = useState<{ id: number; name: string } | null>(null);
  const [removing, setRemoving] = useState<Folder | null>(null);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const run = async (work: () => Promise<Folder[]>, done?: () => void) => {
    setBusy(true);
    try {
      onChanged(await work());
      setProblem(undefined);
      done?.();
    } catch (error) {
      setProblem((error as Error).message);
    }
    setBusy(false);
  };
  const add = () => (name.trim() ? run(() => store.save(name), () => setName('')) : setProblem(text('Needed', text('FolderName'))));
  return (
    <>
      <Dialog open title={text('Folders')} onClose={onClose} onSubmit={() => (edited ? run(() => store.save(edited.name, edited.id), () => setEdited(null)) : add())} footer={<CloseButton>{text('Close')}</CloseButton>}>
        <div className="host-fields">
          {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem}</Callout> : null}
          {folders.length ? <ul className="task-brief project-parts">{folders.map((folder, at) => (
            <li key={folder.FolderId}>
              {edited?.id === folder.FolderId ? <><TextInput aria-label={text('FolderName')} maxLength={100} value={edited.name} onChange={value => setEdited({ id: folder.FolderId, name: value })} /><span className="host-line"><Button size="sm" type="submit" busy={isBusy}>{text('Save')}</Button><Button size="sm" variant="quiet" onClick={() => setEdited(null)}>{text('Cancel')}</Button></span></> : <>
                <span><bdi>{folder.Name}</bdi> <span className="lz-muted">{text('ProjectsIn', number(folder.Projects))}</span></span>
                <span className="host-line">
                  <IconButton size="sm" variant="quiet" icon="up" label={text('UpOne', folder.Name)} disabled={at === 0 || isBusy} onClick={() => run(() => store.order(stepped(folders, at, -1).map(one => one.FolderId)))} />
                  <IconButton size="sm" variant="quiet" icon="down" label={text('DownOne', folder.Name)} disabled={at === folders.length - 1 || isBusy} onClick={() => run(() => store.order(stepped(folders, at, 1).map(one => one.FolderId)))} />
                  <IconButton size="sm" variant="quiet" icon="edit" label={text('RenameOne', folder.Name)} onClick={() => setEdited({ id: folder.FolderId, name: folder.Name })} />
                  <IconButton size="sm" variant="quiet" icon="trash" label={text('RemoveOne', folder.Name)} onClick={() => setRemoving(folder)} />
                </span>
              </>}
            </li>
          ))}</ul> : <p>{text('NoFolders')}</p>}
          {edited ? null : <Field label={text('NewFolder')}><TextInput maxLength={100} value={name} onChange={setName} end={<Button size="sm" type="submit" busy={isBusy}>{text('AddFolder')}</Button>} /></Field>}
        </div>
      </Dialog>
      <ConfirmDialog open={removing !== null} title={text('RemoveFolder', removing?.Name ?? '')} confirmText={text('Remove')} danger onCancel={() => setRemoving(null)} onConfirm={async () => { onChanged(await store.remove(removing!.FolderId)); setRemoving(null); }}>{text('RemoveFolderText')}</ConfirmDialog>
    </>
  );
}
