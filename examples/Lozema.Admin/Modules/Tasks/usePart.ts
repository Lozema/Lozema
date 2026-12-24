import { showToast } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask } from '../Shared/page.tsx';

/** On a page that lists tasks the panel opens it, and on the page of a task the page of the other one. */
export const taskLink = (id: number): string => (/\/tasks\/\d+\/?$/.test(location.pathname) ? resolveUrl(`~/tasks/${id}`) : `?task=${id}`);

export const refused = (error: unknown): void => { showToast((error as Error).message, { tone: 'danger' }); };

/**
 * What one part of an open task shows, and what is stored from it at once. `version` is that of the task: a new one asks again.
 * `onChanged` runs after each change, so that the rest of the page follows.
 */
export function usePart<Answer extends ServiceResponse>(service: string, id: number, version: number, onChanged: () => void) {
  const [found, setFound] = useState<Answer>();
  const [problem, setProblem] = useState<string>();
  const [asked, setAsked] = useState(0);
  useEffect(() => {
    let isWanted = true;
    ask<Answer>(service, { TaskId: id }).then(
      answer => { if (isWanted) { setFound(answer); setProblem(undefined); } },
      (error: Error) => { if (isWanted) setProblem(error.message); },
    );
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new version means that something happened, and a new count that somebody asks again
  }, [service, id, version, asked]);
  const load = useCallback(() => setAsked(count => count + 1), []);
  /** Stores something and reads the part anew, also when the server refused, because then somebody else may have changed it. Says whether it was stored. */
  const act = async (change: string, request: object, done?: string): Promise<boolean> => {
    try {
      await ask(change, request);
      if (done) showToast(done);
      onChanged();
      return true;
    } catch (error) {
      refused(error);
      return false;
    } finally {
      load();
    }
  };
  return { found, setFound, problem, load, act };
}
