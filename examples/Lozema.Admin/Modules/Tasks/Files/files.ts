import { formatNumber } from '@lozema/core';
import { resolveUrl, stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { reader, say } from '../../Shared/page.tsx';
import { sendFile } from '../../Shared/sendFile.ts';

/** TaskFile of the server, without its bytes. */
export interface TaskFile {
  FileId: number;
  TaskId: number;
  TaskTitle: string;
  CommentId?: number;
  IsInternal: boolean;
  Name: string;
  ContentType: string;
  Size: number;
  Width?: number;
  Height?: number;
  InsertDate: string;
  SenderName: string;
  RemovedDate?: string;
  RemoverName?: string;
  CanShow: boolean;
  MayRemove: boolean;
}
export interface FileLimits { LargestMegabytes: number; MostFiles: number; Kinds: string[]; Endings: string[] }
export interface Files extends ServiceResponse { Files: TaskFile[]; Limits: FileLimits; MayAdd: boolean }

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskFiles.${key}`), ...values);
export const MB = 1_048_576;
export const sizeText = (bytes: number): string => (bytes < MB / 10
  ? text('Kilobytes', formatNumber(Math.max(1, Math.round(bytes / 1024)), reader))
  : text('Megabytes', formatNumber(bytes / MB, reader, { maximumFractionDigits: 1 })));
export const addressOf = (file: TaskFile): string => resolveUrl(`~/tasks/files/${file.FileId}`);

/** @param isDraft For a comment that is being written. The file belongs to nobody else until the comment is sent. */
export const send = (taskId: number, isDraft: boolean) => async (file: File, tools: Parameters<typeof sendFile>[3]): Promise<TaskFile> =>
  (await sendFile<ServiceResponse & { File: TaskFile }>(`Tasks/File/Add?taskId=${taskId}&isDraft=${isDraft}`, file, file.name, tools, text('NotSent'))).File;
