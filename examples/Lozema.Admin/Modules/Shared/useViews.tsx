/** @jsxImportSource react */
import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react';
import { withView, type Opening } from './views.ts';

/* Loaded beside the list, which does not wait for it. */
const Menu = lazy(() => import('./ViewsMenu.tsx'));
export const ViewsMenu = (props: ComponentProps<typeof Menu>) => <Suspense><Menu {...props} /></Suspense>;

/** The open view and the order of a list. `keep` writes the filters and the view into the address. */
export function useViews(grid: { hearOrder: (tell: (sort: readonly string[]) => void) => void }, opening: Opening) {
  const [view, setView] = useState(opening.view);
  const [sort, setSort] = useState(opening.sort);
  useEffect(() => { grid.hearOrder(setSort); }, [grid]);
  const keep = (address: string, open = view) => {
    setView(open);
    history.replaceState(null, '', location.pathname + withView(address, open));
  };
  return { view, sort, setSort, keep };
}
