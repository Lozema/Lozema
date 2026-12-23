/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge, Icon } from '@lozema/react';
import { resolveUrl, serviceCall, stringFormat, type ListResponse, type RetrieveResponse, type ServiceResponse } from '@serenity-is/corelib';
import type { Column, GridOptions, ItemMetadata } from '@serenity-is/sleekgrid';
import { FilteredGrid } from '../../Shared/FilteredGrid.ts';
import { drawn, momentText, reader, say, zone } from '../../Shared/page.tsx';
import { CURRENCY, lineTotal, productName, toRequest, TONES, type Filters, type Order, type OrderLine, type PageData } from './orders.ts';

interface Options { page: Pick<PageData, 'Statuses' | 'Payments'>; filters: Filters }
/** A row below its order: one of its lines, or the names of their columns. Its number is below zero, so it is never that of an order. */
interface Below extends Order { Line: OrderLine | 'names' }

const title = (field: string): string => say(`Db.Sales.Order.${field}`);
const isBelow = (item: Order): item is Below => 'Line' in item;
const money = (amount: number) => <span className="lz-num">{formatMoney(amount, CURRENCY, reader)}</span>;

/** The orders, newest first. A press on the number opens the order, and the arrow before it shows its products here. */
export class OrdersGrid extends FilteredGrid<Order, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Sales.OrdersGrid');

  private unfolded = new Map<number, Below[]>();
  private below = 0;
  private sum: number | null = null;

  protected override getIdProperty() { return 'OrderId'; }
  protected override getService() { return 'Sales/Order'; }
  protected override getInitialTitle(): string { return say('Site.Orders.Title'); }
  protected override toRequest(filters: Filters) { return toRequest(filters, zone); }
  protected override usualSort() { return ['OrderId desc']; }

  /** The number is that of the loaded orders, because the group can go on on the next page. */
  showGroups(fields: readonly string[]) {
    const { Statuses, Payments } = this.options.page;
    const names: Record<string, Record<string, string>> = { Status: Statuses, Payment: Payments };
    this.groupBy(fields.map(field => ({ field, title: (value, rows) => {
      const count = formatNumber(rows.filter(row => !isBelow(row)).length, reader);
      return drawn(<><span className="host-group-of">{title(field)}:</span> <strong><bdi>{names[field]?.[String(value)] ?? String(value)}</bdi></strong> <span className="host-group-of">{stringFormat(say('Site.Orders.OnThisPage'), count)}</span></>);
    } })));
  }

  protected override phoneLines(): [string, string?][] { return [['OrderId', 'Status'], ['CustomerName'], ['OrderDate', 'Total']]; }

  protected override createColumns(): Column<Order>[] {
    const columns: Column<Order>[] = [
      { field: 'OrderId', name: title('OrderId'), width: 135, format: ({ item }) => item ? this.numberOf(item) : '' },
      { field: 'CustomerName', name: title('CustomerName'), width: 230, format: ({ item }) => drawn(<bdi>{item?.CustomerName}</bdi>) },
      { field: 'OrderDate', name: title('OrderDate'), width: 170, format: ({ item }) => item ? drawn(<span className="lz-num lz-ltr">{momentText(item.OrderDate)}</span>) : '' },
      { field: 'Status', name: title('Status'), width: 135, format: ({ item }) => item ? drawn(<Badge tone={TONES[item.Status]}>{this.options.page.Statuses[item.Status] ?? item.Status}</Badge>) : '' },
      { field: 'LineCount', name: title('LineCount'), width: 115, format: ({ item }) => drawn(<span className="lz-num">{formatNumber(item?.LineCount ?? 0, reader)}</span>) },
      { field: 'Total', name: title('Total'), width: 160, format: ({ item }) => item ? drawn(money(item.Total)) : '' },
    ];
    /* The grid draws its footer again whenever its rows change. */
    return this.fit(columns.map(column => ({ ...column, sortable: true, groupTotalsFormat: () => this.footerOf(column.field!) })));
  }

  protected override getSlickOptions(): GridOptions { return { ...super.getSlickOptions(), showFooterRow: true }; }

  private numberOf(order: Order): DocumentFragment {
    const box = drawn(<span className="host-line"><button type="button" className="host-unfold" aria-expanded={this.unfolded.has(order.OrderId)} aria-label={stringFormat(say('Site.Orders.ShowLines'), order.OrderId)}><Icon name="next" /></button><a className="lz-num" href={resolveUrl(`~/orders/${order.OrderId}`)}>{order.OrderId}</a></span>);
    const button = box.querySelector('button')!;
    button.addEventListener('click', () => { void this.unfold(order, button); });
    return box;
  }

  /** The products are read when they are asked for. The list itself stays as it is. */
  private async unfold(order: Order, button: HTMLButtonElement) {
    const open = this.unfolded.get(order.OrderId);
    if (open) {
      this.unfolded.delete(order.OrderId);
      button.ariaExpanded = 'false';
      this.changeRows(() => { for (const row of open) this.view.deleteItem!(row.OrderId); });
      return;
    }
    if (button.ariaBusy === 'true') return;
    button.ariaBusy = 'true';
    try {
      const { Entity } = await serviceCall<RetrieveResponse<Order>>({ service: 'Sales/Order/Retrieve', request: { EntityId: order.OrderId } });
      const at = this.view.getItems().indexOf(order);
      /* The list may show other orders by now. */
      if (at < 0) return;
      const rows = [...(this.isPhone ? [] : ['names' as const]), ...(Entity?.Lines ?? [])].map(line => ({ ...order, OrderId: --this.below, Line: line }));
      this.unfolded.set(order.OrderId, rows);
      button.ariaExpanded = 'true';
      this.changeRows(() => rows.forEach((row, i) => this.view.insertItem!(at + 1 + i, row)));
    } catch { /* The framework has told the reader. */ } finally {
      button.ariaBusy = null;
    }
  }

  private changeRows(change: () => void) {
    this.view.beginUpdate();
    try { change(); } finally { this.view.endUpdate(); }
  }

  protected override getItemMetadata(item: Order, index: number): ItemMetadata<Order> {
    if (!isBelow(item)) return super.getItemMetadata(item, index) as ItemMetadata<Order>;
    const { Line: line } = item;
    const cssClasses = 'host-below';
    if (line === 'names') {
      const name = (key: string) => ({ format: () => say(key) });
      return { cssClasses: `${cssClasses} host-below-names`, columns: { OrderId: { format: () => '' }, CustomerName: { ...name('Site.Orders.Product'), colspan: 2 }, Status: name('Db.Sales.OrderLine.Price'), LineCount: name('Db.Sales.OrderLine.Quantity'), Total: name('Site.Orders.LineTotal') } };
    }
    const product = <bdi>{productName(line, reader.language) ?? say('Site.Orders.DeletedProduct')}</bdi>;
    const quantity = <span className="lz-num">{formatNumber(line.Quantity, reader)}</span>;
    if (this.isPhone) return { cssClasses, columns: { OrderId: { format: () => drawn(<div><div>{product}</div><div><span>{say('Db.Sales.OrderLine.Quantity')}</span>{quantity}</div><div><span>{say('Site.Orders.LineTotal')}</span>{money(lineTotal(line))}</div></div>) } } };
    return { cssClasses, columns: {
      OrderId: { format: () => '' },
      CustomerName: { colspan: 2, format: () => drawn(product) },
      Status: { format: () => drawn(money(line.Price)) },
      LineCount: { format: () => drawn(quantity) },
      Total: { format: () => drawn(money(lineTotal(line))) },
    } };
  }

  protected override onViewProcessData(response: ListResponse<Order>): ListResponse<Order> {
    this.unfolded.clear();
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
