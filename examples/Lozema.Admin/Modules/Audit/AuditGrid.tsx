/** @jsxImportSource react */
import { formatDateTime, formatLongDate, formatNumber, fromMoment } from '@lozema/core';
import { EntityGrid, type ListRequest, type ToolButton } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { fieldName, toRequest, type Entry, type Filters, type Names } from './entries.ts';
import { ActionBadge, EntryChange } from './EntryChange.tsx';
import { drawn, reader, say, zone } from './page.tsx';

interface Options { names: Names; filters: Filters; onOpen: (entry: Entry) => void }

const dayOf = (entry: Entry): string => fromMoment(entry.Time, zone).date;
export const momentOf = (entry: Entry): string => { const { date, time } = fromMoment(entry.Time, zone); return formatDateTime(`${date}T${time}`, reader); };

/** The entries, newest first, under the day of the reader on which they happened. */
export class AuditGrid extends EntityGrid<Entry, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Audit.AuditGrid');

  protected override getIdProperty() { return 'AuditEntryId'; }
  protected override getService() { return 'Audit/AuditEntry'; }
  protected override getInitialTitle(): string { return say('Site.Audit.Title'); }
  /** Nobody adds, changes or removes an entry, and the filters of the page do the search. */
  protected override getButtons(): ToolButton[] { return []; }
  protected override createQuickSearchInput() { /* see getButtons */ }

  protected override createColumns(): Column<Entry>[] {
    const { names, onOpen } = this.options;
    const title = (field: string) => say(`Db.Audit.AuditEntry.${field}`);
    /* The order is that of time: a heading for each day makes no sense in another one. */
    const columns: Column<Entry>[] = [
      { field: 'Time', name: title('Time'), width: 170, format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open lz-num lz-ltr';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = momentOf(item);
        open.addEventListener('click', () => onOpen(item));
        return open;
      } },
      { field: 'Username', name: title('Username'), width: 150, format: ({ item }) => drawn(<bdi>{item?.Username ?? say('Site.Audit.Server')}</bdi>) },
      { field: 'Action', name: title('Action'), width: 170, format: ({ item }) => item ? drawn(<ActionBadge names={names} action={item.Action} />) : '' },
      { field: 'RecordType', name: title('RecordType'), width: 120, format: ({ item }) => names.Types[item?.RecordType ?? '']?.Name ?? item?.RecordType ?? '' },
      { field: 'RecordName', name: title('RecordName'), width: 190, format: ({ item }) => drawn(<bdi>{item?.RecordName ?? item?.RecordId}</bdi>) },
      { field: 'Changes', name: title('Changes'), width: 460, format: ({ item }) => {
        const [first, ...more] = item?.Changes ?? [];
        return item && first ? drawn(<span className="host-line"><span className="host-field">{fieldName(names, item.RecordType, first.Field)}</span><EntryChange names={names} entry={item} change={first} />{more.length ? <span className="host-more lz-num" dir="ltr">+{formatNumber(more.length, reader)}</span> : null}</span>) : '';
      } },
    ];
    return columns.map(column => ({ ...column, sortable: false }));
  }

  protected override afterInit() {
    super.afterInit();
    this.view.setGrouping?.([{ getter: dayOf, comparer: () => 0, displayTotalsRow: false, format: ({ item }) => formatLongDate(String(item?.value), reader) }]);
  }

  protected override onViewSubmit(): boolean {
    if (!super.onViewSubmit()) return false;
    const { ContainsText, EqualityFilter, Criteria } = toRequest(this.options.filters, zone);
    const request = this.view.params as ListRequest;
    request.ContainsText = ContainsText;
    request.EqualityFilter = EqualityFilter;
    if (Criteria) request.Criteria = Criteria;
    else delete request.Criteria;
    return true;
  }

  filterBy(filters: Filters) {
    this.options.filters = filters;
    this.view.seekToPage = 1;
    this.refresh();
  }
}
