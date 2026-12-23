/** @jsxImportSource react */
import { SavedViews } from '@lozema/react/grid-tools';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask } from './page.tsx';
import { contentOf, shownIn, type Shown, type ViewsData } from './views.ts';

interface Answer extends ServiceResponse, ViewsData { Saved?: number }
interface Props {
  /** The name of the list in SavedViews.cs. */
  list: string;
  data: ViewsData;
  view: number | null;
  shown: Shown;
  /** The same filters as the page itself would write them, so that an older view is not taken for a changed one. */
  tidy: (address: string) => string;
  /** Another view is open now. `shown` is missing when the list already shows it. */
  onView: (view: number | null, shown?: Shown) => void;
}

/** The saved views of a list. The page loads it later, because the list works without it. */
export default function ViewsMenu({ list, data, view, shown, tidy, onView }: Props) {
  const [{ Views: views, First: first, CanShare: canShare }, setData] = useState(data);
  const now = contentOf(shown);
  const contentIn = (id: number | null) => views.find(one => one.Id === id)?.Content ?? '';
  const stored = shownIn(contentIn(view));
  const call = async (service: string, request: object) => {
    const answer = await ask<Answer>(`Settings/SavedView/${service}`, { List: list, ...request });
    setData(answer);
    return answer;
  };
  return (
    <SavedViews views={views.map(one => ({ id: String(one.Id), name: one.Name, shared: one.Shared, readOnly: one.ReadOnly }))} current={view === null ? null : String(view)} first={first ? String(first) : null}
      canShare={canShare} changed={now !== contentOf({ address: tidy(stored.address), sort: stored.sort })}
      onOpen={id => { const next = id === null ? null : Number(id); onView(next, shownIn(contentIn(next))); }}
      onCreate={async ({ name, shared }) => { const { Saved } = await call('Save', { Name: name, Shared: shared, Content: now }); onView(Saved ?? null); }}
      onSave={id => call('Save', { Id: Number(id), Content: now })}
      onRename={(id, { name, shared }) => call('Save', { Id: Number(id), Name: name, Shared: shared })}
      onRemove={async id => { await call('Delete', { Id: Number(id) }); onView(null, { address: '', sort: [] }); }}
      onFirst={id => call('SetFirst', { Id: id === null ? null : Number(id) })} />
  );
}
