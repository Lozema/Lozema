/** @jsxImportSource react */
import { ConfirmDialog, showToast } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { ask } from '../../Shared/page.tsx';
import { hoursOf, type Entry } from './hours.ts';
import { text, timeChanged } from './time.ts';

/** Asks before hours are deleted. */
export default function DeleteDialog({ entry: { TimeEntryId, Version, Minutes }, name, onClose }: { entry: Entry; name: string; onClose: () => void }) {
  const remove = async () => {
    await ask<ServiceResponse>('Tasks/Time/Delete', { Key: { TimeEntryId, Version } });
    onClose();
    showToast(text('Deleted'));
    timeChanged();
  };
  return <ConfirmDialog open title={text('DeleteAsk')} confirmText={text('Delete')} danger onCancel={onClose} onConfirm={remove}>{text('DeleteText', name, hoursOf(Minutes))}</ConfirmDialog>;
}
