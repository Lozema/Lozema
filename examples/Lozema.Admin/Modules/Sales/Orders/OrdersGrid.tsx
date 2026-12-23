/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge } from '@lozema/react';
import { EntityGrid, resolveUrl, type ListRequest, type ToolButton } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { drawn, momentText, reader, say, zone } from '../../Shared/page.tsx';
import { CURRENCY, toRequest, TONES, type Filters, type Order } from './orders.ts';

interface Options { statuses: Record<string, string>; filters: Filters }

/** The orders, newest first. A press on the number opens the order. */
export class OrdersGrid extends EntityGrid<Order, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Sales.OrdersGrid');

  protected override getIdProperty() { return 'OrderId'; }
  protected override getService() { return 'Sales/Order'; }
  protected override getInitialTitle(): string { return say('Site.Orders.Title'); }
  /** Orders arrive from outside, and the filters of the page do the search. */
  protected override getButtons(): ToolButton[] { return []; }
  protected override createQuickSearchInput() { /* see getButtons */ }

  protected override createColumns(): Column<Order>[] {
    const title = (field: string) => say(`Db.Sales.Order.${field}`);
    const columns: Column<Order>[] = [
      { field: 'OrderId', name: title('OrderId'), width: 130, format: ({ item }) => drawn(<a className="lz-num" href={resolveUrl(`~/orders/${item?.OrderId}`)}>{item?.OrderId}</a>) },
      { field: 'CustomerName', name: title('CustomerName'), width: 280, format: ({ item }) => drawn(<bdi>{item?.CustomerName}</bdi>) },
      { field: 'OrderDate', name: title('OrderDate'), width: 180, format: ({ item }) => item ? drawn(<span className="lz-num lz-ltr">{momentText(item.OrderDate)}</span>) : '' },
      { field: 'Status', name: title('Status'), width: 150, format: ({ item }) => item ? drawn(<Badge tone={TONES[item.Status]}>{this.options.statuses[item.Status] ?? item.Status}</Badge>) : '' },
      { field: 'LineCount', name: title('LineCount'), width: 120, format: ({ item }) => drawn(<span className="lz-num">{formatNumber(item?.LineCount ?? 0, reader)}</span>) },
      { field: 'Total', name: title('Total'), width: 180, format: ({ item }) => item ? drawn(<span className="lz-num">{formatMoney(item.Total, CURRENCY, reader)}</span>) : '' },
    ];
    return columns.map(column => ({ ...column, sortable: true }));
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
