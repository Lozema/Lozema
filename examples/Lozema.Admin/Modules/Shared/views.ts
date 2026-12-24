/** SavedView and SavedViewsResponse of the server. */
export interface StoredView { Id: number; Name: string; Shared?: boolean; ReadOnly?: boolean; Content: string }
export interface ViewsData { Views: StoredView[]; First?: number; CanShare?: boolean; Layout?: string }

/** What a list shows: its filters and groups as they stand in the address, and its order. An empty order is the usual one. */
export interface Shown { address: string; sort: readonly string[] }
export interface Opening extends Shown { view: number | null }

/** As it is stored: an address without its question mark, with the order in it. */
export function contentOf({ address, sort }: Shown): string {
  const given = new URLSearchParams(address);
  given.delete('view');
  if (sort.length) given.set('sort', sort.join(','));
  return given.toString();
}

export function shownIn(content: string): Shown {
  const given = new URLSearchParams(content);
  const sort = (given.get('sort') ?? '').split(',').filter(field => /^\w+( desc)?$/i.test(field));
  given.delete('sort');
  return { address: given.size ? `?${given}` : '', sort };
}

/** The address with the open view in it, so that a reload shows the same. What stands beside the list under the name `record` stays open. */
export function withView(address: string, view: number | null, record?: string): string {
  const given = new URLSearchParams(address);
  if (view) given.set('view', String(view));
  const open = record && new URLSearchParams(location.search).get(record);
  if (open) given.set(record, open);
  return given.size ? `?${given}` : '';
}

/** What the list begins with. Filters in the address come first: they are from a link. Without any, it is the chosen view of the person. */
export function openingOf(address: string, { Views, First }: ViewsData, record?: string): Opening {
  const given = new URLSearchParams(address);
  if (record) given.delete(record);
  const named = Views.find(view => String(view.Id) === given.get('view'));
  given.delete('view');
  if (given.size) return { view: named?.Id ?? null, address: `?${given}`, sort: named ? shownIn(named.Content).sort : [] };
  const view = named ?? Views.find(one => one.Id === First);
  return view ? { view: view.Id, ...shownIn(view.Content) } : { view: null, address: '', sort: [] };
}
