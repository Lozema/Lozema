/** @jsxImportSource react */
import { useAddress } from '@lozema/react';
import { lazy, Suspense, useEffect } from 'react';
import { allTexts, idOf, linkAt } from './taskLink.ts';

const TaskPanel = lazy(async () => { await allTexts(); return import('./Page/TaskPanel.tsx'); });
const Previews = lazy(() => import('./Previews.tsx'));

/**
 * Shows the task of the address, `?task=1042`, over the page. Put it once on every page that lists tasks. A plain link `href="?task=1042"`
 * opens it, so a link also works in a new window and can be sent to somebody, and shows a small card before it is opened.
 */
export function OpenTask({ onChanged }: { onChanged: () => void }) {
  const [asked, open] = useAddress('task');
  useEffect(() => {
    const listener = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = linkAt(event);
      if (!link) return;
      event.preventDefault();
      open(String(idOf(link)));
    };
    document.addEventListener('click', listener);
    return () => document.removeEventListener('click', listener);
  });
  const id = Number(asked);
  return <><Suspense><Previews /></Suspense>{Number.isInteger(id) && id > 0 ? <Suspense><TaskPanel key={id} id={id} onClose={() => open(null)} onChanged={onChanged} /></Suspense> : null}</>;
}
