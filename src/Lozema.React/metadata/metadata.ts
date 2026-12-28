/* What the server says about its forms and lists. A file of its own: `import { loadForm } from '@lozema/react/metadata'`.
   It speaks the open contract of Lozema, described at `/api/metadata/v1/openapi.json`, and knows nothing of what stands behind it. */
import type { DescribedData, DescribedNames } from '../description/types';

export type { DescribedChoice, DescribedData, DescribedField, DescribedName, DescribedNames, DescribedRelation, DescribedRights, ListFilter, ListOrder, ListQuestion } from '../description/types';

/** Why there is no description. */
export type MetadataFault = 'signedOut' | 'notFound' | 'failed';
export class MetadataError extends Error {
  readonly fault: MetadataFault;
  constructor(fault: MetadataFault, what: string) {
    super(`${what}: ${fault}`);
    this.name = 'MetadataError';
    this.fault = fault;
  }
}
export interface MetadataOptions {
  /** Where the application has the addresses. */
  address?: string | undefined;
  signal?: AbortSignal | undefined;
}

const load = async <Answer extends { version: number }>(path: string, { address = '/api/metadata/v1', signal }: MetadataOptions): Promise<Answer> => {
  const answer = await fetch(`${address}${path}`, { headers: { accept: 'application/json' }, signal: signal ?? null, redirect: 'manual' });
  /* Whoever is signed out may be sent to the page for that, which is no description. */
  if (answer.status === 401 || answer.type === 'opaqueredirect') throw new MetadataError('signedOut', path);
  if (answer.status === 404) throw new MetadataError('notFound', path);
  if (!answer.ok) throw new MetadataError('failed', path);
  /* The components say it when the version is newer than they know. */
  return await answer.json() as Answer;
};

/** The fields of a form, for the reader and in their language. Give it to `SmartForm`. */
export const loadForm = (key: string, options: MetadataOptions = {}): Promise<DescribedData> => load(`/forms/${encodeURIComponent(key)}`, options);
/** The columns of a list, for the reader and in their language. Give it to `useSmartData`. */
export const loadList = (key: string, options: MetadataOptions = {}): Promise<DescribedData> => load(`/lists/${encodeURIComponent(key)}`, options);
/** All forms and lists that the reader may open. */
export const loadNames = (options: MetadataOptions = {}): Promise<DescribedNames> => load('/', options);
