/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge } from '@lozema/react';
import { resolveUrl, serviceCall, stringFormat, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import type { Column, GridOptions, ItemMetadata } from '@serenity-is/sleekgrid';
import { ListGrid, type ListLayout } from '@lozema/bridge/list-grid';
import type { OpenRows } from '@lozema/bridge/list-parts';
import { drawn, groupTitle, momentText, reader, say, zone } from '../../Shared/page.tsx';
import { CURRENCY, toRequest, TONES, type Filters, type Order, type PageData } from './orders.ts';

interface Options {
  page: Pick<PageData, 'Statuses' | 'Payments'>;
  filters: Filters;
  layout?: ListLayout;
  /** A press on a number. A press that asks for a new tab still opens the page of the order. */
  onOpen: (id: number) => void;
  /** The orders of this page of the list, in their order. */
  onRows: (ids: number[]) => void;
}
/** What stays of the list while an order stands beside it. */
const NARROW = ['OrderId', 'CustomerName', 'Status'];

const title = (field: string): string => say(`Db.Sales.Order.${field}`);
const money = (amount: number) => <span className="lz-num">{formatMoney(amount, CURRENCY, reader)}</span>;

/** The orders, newest first. A press on the number opens the order, and the arrow before it shows its products here. */
export class OrdersGrid extends ListGrid<Order, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Sales.OrdersGrid');

  /** The products of an order below it. Loaded beside the list. */
  private declare lines?: OpenRows;
  private sum: number | null = null;
  private openId: number | null = null;
  private isNarrow = false;

  protected override getIdProperty() { return 'OrderId'; }
  protected override getService() { return 'Sales/Order'; }
  protected override getInitialTitle(): string { return say('Site.Orders.Title'); }
  protected override toRequest(filters: Filters) { return toRequest(filters, zone); }
  protected override usualSort() { return ['OrderId desc']; }

  /** The number is that of the loaded orders, because the group can go on on the next page. */
  showGroups(fields: readonly string[]) {
    const { Statuses, Payments } = this.options.page;
    const names: Record<string, Record<string, string>> = { Status: Statuses, Payment: Payments };
    this.groupBy(fields.map(field => ({ field, title: (value, rows) => groupTitle(title(field), names[field]?.[String(value)] ?? String(value), rows.filter(row => !this.lines?.isDetail(row)).length) })));
  }

  protected override phoneLines(): [string, string?][] { return [['OrderId', 'Status'], ['CustomerName'], ['OrderDate', 'Total']]; }

  protected override createColumns(): Column<Order>[] {
    const columns: Column<Order>[] = [
      { field: 'OrderId', name: title('OrderId'), width: 150, minWidth: this.isNarrow ? 110 : 148, format: ({ item }) => item ? this.numberOf(item) : '' },
      { field: 'CustomerName', name: title('CustomerName'), width: 230, minWidth: 160, format: ({ item }) => drawn(<bdi>{item?.CustomerName}</bdi>) },
      { field: 'OrderDate', name: title('OrderDate'), width: 170, minWidth: 150, format: ({ item }) => item ? drawn(<span className="lz-num lz-ltr">{momentText(item.OrderDate)}</span>) : '' },
      { field: 'Status', name: title('Status'), width: 135, minWidth: 115, format: ({ item }) => item ? drawn(<Badge tone={TONES[item.Status]}>{this.options.page.Statuses[item.Status] ?? item.Status}</Badge>) : '' },
      { field: 'LineCount', name: title('LineCount'), width: 145, minWidth: 135, format: ({ item }) => drawn(<span className="lz-num">{formatNumber(item?.LineCount ?? 0, reader)}</span>) },
      { field: 'Total', name: title('Total'), width: 160, minWidth: 115, format: ({ item }) => item ? drawn(money(item.Total)) : '' },
    ];
    /* The grid draws its footer again whenever its rows change. */
    return this.fit((this.isNarrow ? columns.filter(({ field }) => NARROW.includes(field!)) : columns).map(column => ({ ...column, sortable: true, groupTotalsFormat: () => this.footerOf(column.field!) })));
  }

  protected override getSlickOptions(): GridOptions { return { ...super.getSlickOptions(), showFooterRow: true }; }

  protected override afterInit() {
    super.afterInit();
    void import('@lozema/bridge/list-parts').then(({ openRows }) => {
      this.lines = openRows<Order>(this, {
        name: order => String(order.OrderId),
        label: order => stringFormat(say('Site.Orders.ShowLines'), order.OrderId),
        /* Beside an open order there is no room for them. */
        has: () => !this.isNarrow,
        render: async ({ OrderId }, place, signal) => (await import('./OrderLines.tsx')).showLines(OrderId, place, signal),
      });
    });
  }

  private numberOf({ OrderId: id }: Order): DocumentFragment {
    const box = drawn(<a className="lz-num" aria-current={id === this.openId || undefined} href={resolveUrl(`~/orders/${id}`)}>{id}</a>);
    box.querySelector('a')!.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      this.options.onOpen(id);
    });
    return box;
  }

  /** Marks the order that is open. Beside it the list keeps only what tells the orders apart. */
  showOpen(id: number | null, isNarrow: boolean) {
    const before = this.openId;
    this.openId = id;
    if (isNarrow !== this.isNarrow) {
      this.isNarrow = isNarrow;
      this.lines?.closeAll();
      /* What the person arranged is meant for the whole width. It stays as it is meanwhile, and comes back. */
      if (isNarrow) this.persistenceLock();
      this.slickGrid.setColumns(this.createSleekColumns());
      if (!isNarrow) {
        this.restoreSettings();
        this.persistenceUnlock();
      }
      this.lines?.adapt();
      /* There is no room for the sum of all orders. */
      this.slickGrid.setFooterRowVisibility(!isNarrow);
      this.slickGrid.setSortColumns((this.view.sortBy ?? []).map(field => ({ columnId: field.replace(/ desc$/i, ''), sortAsc: !/ desc$/i.test(field) })));
    }
    this.slickGrid.resizeCanvas();
    this.slickGrid.invalidate();
    const row = this.view.getRowById!(id ?? before);
    if (row !== undefined) this.slickGrid.scrollRowIntoView(row, false);
  }

  /** To the number of an order that was closed, so that the keyboard goes on from there. */
  focusOn(id: number) { this.domNode.querySelector<HTMLElement>(`a[href$="/orders/${id}"]`)?.focus(); }

  /** An order that has changed beside the list. It keeps its place until the list is read again. False when the list knew it already or does not show it. */
  changeOrder(order: Order): boolean {
    const row = this.view.getItemById(order.OrderId);
    if (!row || row.Version === order.Version) return false;
    const { Lines: _, ...changed } = order;
    this.view.updateItem!(order.OrderId, { ...row, ...changed, LineCount: row.LineCount! });
    void this.showSum();
    return true;
  }

  protected override getItemMetadata(item: Order, index: number): ItemMetadata<Order> {
    const usual = super.getItemMetadata(item, index) as ItemMetadata<Order>;
    return item.OrderId === this.openId ? { ...usual, cssClasses: `${usual?.cssClasses ?? ''} host-open-row` } : usual;
  }

  protected override onViewProcessData(response: ListResponse<Order>): ListResponse<Order> {
    this.options.onRows((response.Entities ?? []).map(order => order.OrderId));
    void this.showSum();
    return super.onViewProcessData(response);
  }

  /** Below the table: what all orders of the list come to, not only those of this page. */
  private async showSum() {
    const { filters } = this.options;
    let sum: number | null = null;
    /* Without the sum the list still works. */
    try { sum = (await serviceCall<ServiceResponse & { Total: number }>({ service: 'Sales/Order/Sum', request: this.toRequest(filters), errorMode: 'none' })).Total; } catch { /* It stays empty. */ }
    if (filters !== this.options.filters) return;
    this.sum = sum;
    for (const { id } of this.slickGrid.getColumns()) this.slickGrid.getFooterRowColumn(id!).replaceChildren(this.footerOf(id!));
  }

  private footerOf(column: string): DocumentFragment {
    const cell = document.createDocumentFragment();
    /* The grid draws its first footer before this class has its fields. */
    if (this.sum == null) return cell;
    if (column === (this.isPhone ? 'OrderId' : 'CustomerName')) cell.append(say('Site.Orders.AllResults'), ' ');
    if (column === (this.isPhone ? 'OrderId' : 'Total')) cell.append(drawn(<strong>{money(this.sum)}</strong>));
    return cell;
  }
}
