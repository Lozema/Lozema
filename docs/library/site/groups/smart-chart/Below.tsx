/** @jsxImportSource react */
import * as L from '@lozema/react';
import { SmartTable, type SmartData } from '@lozema/react/smart-data';
import type { Product } from '../smart-data/server';

/* In a file of its own, so that the page of the chart does not load a table before it is looked at. */
export default function Below({ data }: { data: SmartData<Product> }) {
  const { language } = L.useReader();
  return <SmartTable data={data} label={language === 'ar' ? 'المنتجات' : 'Products'} rowId={row => String(row.Id)} rowName={row => row.Name} />;
}
