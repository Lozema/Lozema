import { EntityGrid, type ListRequest, type ToolButton } from '@serenity-is/corelib';

/** A grid whose search and filters stand above it in React. The page says what they mean for the list service. */
export abstract class FilteredGrid<Item, Filters, Options extends { filters: Filters }> extends EntityGrid<Item, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.FilteredGrid');

  protected abstract toRequest(filters: Filters): Pick<ListRequest, 'ContainsText' | 'EqualityFilter' | 'Criteria'>;

  protected override getButtons(): ToolButton[] { return []; }
  protected override createQuickSearchInput() { /* see getButtons */ }

  protected override onViewSubmit(): boolean {
    if (!super.onViewSubmit()) return false;
    const request = this.view.params as ListRequest;
    delete request.Criteria;
    Object.assign(request, this.toRequest(this.options.filters));
    return true;
  }

  /** What the list shows now, on all its pages. */
  exportRequest(): ListRequest { return { ...this.toRequest(this.options.filters), Sort: this.view.sortBy }; }

  filterBy(filters: Filters) {
    this.options.filters = filters;
    this.view.seekToPage = 1;
    this.refresh();
  }
}
