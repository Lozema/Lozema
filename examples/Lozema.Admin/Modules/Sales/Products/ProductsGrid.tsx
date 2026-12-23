/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Badge } from '@lozema/react';
import { GridRowSelectionMixin } from '@serenity-is/corelib';
import type { Column } from '@serenity-is/sleekgrid';
import { FilteredGrid } from '../../Shared/FilteredGrid.ts';
import { drawn, momentText, reader, say } from '../../Shared/page.tsx';
import { StatusBadge } from './StatusBadge.tsx';
import { CURRENCY, nameIn, STOCK_LOOK, toRequest, type Filters, type PageData, type Product } from './products.ts';

interface Options { page: PageData; filters: Filters; onOpen: (product: Product) => void; onSelect: (count: number) => void }

export const StockText = ({ page, product }: { page: PageData; product: Product }) => (
  <span className="host-line"><span className="lz-num">{formatNumber(product.Stock, reader)}</span>{STOCK_LOOK[product.StockState] ? <Badge {...STOCK_LOOK[product.StockState]}>{page.StockStates[product.StockState]}</Badge> : null}</span>
);
export const categoryOf = (product: Product): string => nameIn(reader.language, { ArabicName: product.CategoryArabicName, EnglishName: product.CategoryEnglishName });

/** The box of the framework has no name for a screen reader, so this one brings it. */
function chooseAll(): HTMLElement {
  const box = document.createElement('span');
  box.className = 'select-all-items check-box no-float';
  const name = document.createElement('span');
  name.className = 'lz-sr';
  name.textContent = say('Site.Products.ChooseAll');
  box.append(name);
  return box;
}

/** A press on the name opens the product. Rows can be chosen by those who may do something with them. */
export class ProductsGrid extends FilteredGrid<Product, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Sales.ProductsGrid');
  /** Set while the constructor of the framework runs, so a field of its own would empty it again. */
  private declare selection?: GridRowSelectionMixin;

  protected override getIdProperty() { return 'ProductId'; }
  protected override getService() { return 'Sales/Product'; }
  protected override getInitialTitle(): string { return say('Site.Products.Title'); }
  protected override toRequest(filters: Filters) { return toRequest(filters); }

  protected override phoneLines(): [string, string?][] { return [[reader.language === 'en' ? 'EnglishName' : 'ArabicName', 'Price'], ['Code', 'Stock'], [reader.language === 'en' ? 'CategoryEnglishName' : 'CategoryArabicName', 'Status']]; }

  protected override createColumns(): Column<Product>[] {
    const { page, onOpen } = this.options;
    const title = (field: string) => say(`Db.Sales.Product.${field}`);
    const english = reader.language === 'en';
    const columns: Column<Product>[] = [
      { field: english ? 'EnglishName' : 'ArabicName', name: say('Site.Products.Product'), width: 260, format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = nameIn(reader.language, item);
        open.addEventListener('click', () => onOpen(item));
        return open;
      } },
      { field: 'Code', name: title('Code'), width: 130, format: ({ item }) => drawn(<span className="lz-num" dir="ltr">{item?.Code}</span>) },
      { field: english ? 'CategoryEnglishName' : 'CategoryArabicName', name: title('CategoryId'), width: 150, format: ({ item }) => item ? drawn(<bdi>{categoryOf(item)}</bdi>) : '' },
      { field: 'Price', name: say('Site.Products.Price'), width: 140, format: ({ item }) => item ? drawn(<span className="lz-num">{formatMoney(item.Price, CURRENCY, reader)}</span>) : '' },
      { field: 'Stock', name: say('Site.Products.Stock'), width: 150, format: ({ item }) => item ? drawn(<StockText page={page} product={item} />) : '' },
      { field: 'Status', name: title('Status'), width: 140, format: ({ item }) => item ? drawn(<span className="host-line"><StatusBadge page={page} status={item.Status} /></span>) : '' },
      { field: 'LastChanged', name: title('LastChanged'), width: 160, format: ({ item }) => item ? drawn(<span className="lz-num lz-ltr">{momentText(item.LastChanged)}</span>) : '' },
    ];
    const sortable = this.fit(columns.map(column => ({ ...column, sortable: true })));
    return page.MayEdit || page.MayDelete ? [GridRowSelectionMixin.createSelectColumn({ nameFormat: chooseAll, toolTip: say('Site.Products.ChooseAll'), width: 44, minWidth: 44, maxWidth: 44 }), ...sortable] : sortable;
  }

  protected override afterInit() {
    super.afterInit();
    const { page, onSelect } = this.options;
    if (!page.MayEdit && !page.MayDelete) return;
    this.selection = new GridRowSelectionMixin(this);
    this.selection.onSelectionChanged.subscribe(({ count }: { count: number }) => onSelect(count));
  }

  get chosen(): number[] { return this.selection?.getSelectedAsInt32() ?? []; }
  chooseNone() { this.selection?.resetCheckedAndRefresh(); }

  /** What was chosen under other filters is out of sight, so it must not be changed with the rest. */
  override filterBy(filters: Filters) {
    this.selection?.clear();
    super.filterBy(filters);
  }
}
