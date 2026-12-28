/* <div id="Regions"></div> */
import { formatNumber, type Reader } from '@lozema/core';
import { microBullet, microElement } from '@lozema/core/microcharts';
import { EntityGrid } from '@serenity-is/corelib';

interface Region { id?: number; name?: string; sales?: number; goal?: number }

/** A chart of one line in a cell, with `lozema-microcharts.css` on the page. It is no React part, so hundreds of rows scroll as before. */
class RegionsGrid extends EntityGrid<Region> {
  protected override getIdProperty() { return 'id'; }
  protected override getService() { return 'Sales/Region'; }
  protected override getInitialTitle() { return 'المبيعات حسب المنطقة' /* Sales by region */; }
  protected override getButtons() { return []; }
  protected override usePager() { return false; }
  protected override createColumns() {
    const reader: Reader = { language: 'ar' /* en */ };
    return [
      { field: 'name', name: 'المنطقة' /* Region */, width: 160 },
      { field: 'sales', name: 'المبيعات والهدف' /* Sales and target */, width: 200, format: ({ item }: { item?: Region }) => (item ? microElement(microBullet({ value: item.sales!, target: item.goal, max: 400, format: value => formatNumber(value, reader) }, reader)) : '') },
    ];
  }
}

export const regions = new RegionsGrid({ element: '#Regions' });
