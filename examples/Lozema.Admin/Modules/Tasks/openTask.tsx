/** @jsxImportSource react */
import { useAddress } from '@lozema/react';
import { lazy, Suspense, useEffect } from 'react';

const TaskPanel = lazy(() => import('./Page/TaskPanel.tsx'));

/**
 * Shows the task of the address, `?task=1042`, over the page. Put it once on every page that lists tasks. A plain link `href="?task=1042"`
 * opens it, so a link also works in a new window and can be sent to somebody.
 */
export function OpenTask({ onChanged }: { onChanged: () => void }) {
  const [asked, open] = useAddress('task');
  useEffect(() => {
    const listener = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="?task="]') : null;
      if (!link) return;
      event.preventDefault();
      open(new URLSearchParams(link.getAttribute('href')!).get('task'));
    };
    document.addEventListener('click', listener);
    return () => document.removeEventListener('click', listener);
  });
  const id = Number(asked);
  return Number.isInteger(id) && id > 0 ? <Suspense><TaskPanel key={id} id={id} onClose={() => open(null)} onChanged={onChanged} /></Suspense> : null;
}
