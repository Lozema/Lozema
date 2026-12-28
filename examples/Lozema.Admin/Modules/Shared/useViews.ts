import { useEffect, useState } from 'react';
import { withView, type Opening } from './views.ts';
import type { ListLayout } from '@lozema/bridge/list-grid';
import { showToast } from '@lozema/react';
import { ask, say } from './page.tsx';

/** The open view and the order of a list. `keep` writes the filters and the view into the address, and leaves the `record` there that stands beside the list. */
export function useViews(grid: { hearOrder: (tell: (sort: readonly string[]) => void) => void }, opening: Opening, record?: string) {
  const [view, setView] = useState(opening.view);
  const [sort, setSort] = useState(opening.sort);
  useEffect(() => { grid.hearOrder(setSort); }, [grid]);
  const keep = (address: string, open = view) => {
    setView(open);
    history.replaceState(null, '', location.pathname + withView(address, open, record));
  };
  return { view, sort, setSort, keep };
}

let waiting: ReturnType<typeof setTimeout> | undefined;
/** Keeps with the account how a person arranged a list. While an edge is dragged, only the last width is worth a request. */
export const layoutOf = (List: string, content: string | undefined): ListLayout => ({ content: content ?? null, keep: Content => {
  clearTimeout(waiting);
  waiting = setTimeout(() => { ask('Settings/SavedView/SetLayout', { List, Content }).catch(() => showToast(say('Site.SavedViews.NotKept'), { tone: 'danger' })); }, 600);
} });
