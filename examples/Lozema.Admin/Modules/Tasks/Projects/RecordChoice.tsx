/** @jsxImportSource react */
import { showToast } from '@lozema/react';
import { RecordPicker, type PickerColumn } from '@lozema/react/record-picker';
import type { ListResponse } from '@serenity-is/corelib';
import type { Order } from '../../Sales/Orders/orders.ts';
import { nameIn, type Product } from '../../Sales/Products/products.ts';
import { ask, momentText, reader } from '../../Shared/page.tsx';
import type { TaskRecord } from '../Page/task.ts';
import { text } from './marks.tsx';
import type { RecordType } from './projects.ts';

/** One record in the list, whatever its kind is. */
interface Choice { id: string; name: string; cells: Record<string, string> }
interface Kind { service: string; sort: string[]; hint: string; columns: readonly PickerColumn<Choice>[]; read: (row: never) => Choice }

const cell = (id: string, title: string, isCode = false): PickerColumn<Choice> => ({ id, title: text(title), show: one => (isCode ? <bdi className="lz-num" dir="ltr">{one.cells[id]}</bdi> : <bdi>{one.cells[id]}</bdi>) });
/* The lists of the application itself, so the picker finds what their pages find, with the same rights. */
const KINDS: Record<RecordType, Kind> = {
  'Sales.Order': {
    service: 'Sales/Order/List', sort: ['OrderDate DESC'], hint: 'FindOrder', columns: [cell('number', 'OrderNumber', true), cell('customer', 'Customer'), cell('date', 'OrderDate', true)],
    read: (order: Order) => ({ id: String(order.OrderId), name: `${order.OrderId} ${order.CustomerName}`, cells: { number: String(order.OrderId), customer: order.CustomerName, date: momentText(order.OrderDate) } }),
  },
  'Sales.Product': {
    service: 'Sales/Product/List', sort: ['ProductId DESC'], hint: 'FindProduct', columns: [cell('name', 'ProductName'), cell('code', 'ProductCode', true)],
    read: (product: Product) => ({ id: String(product.ProductId), name: nameIn(reader.language, product), cells: { name: nameIn(reader.language, product), code: product.Code } }),
  },
};

/** Finds an order or a product and connects it with the project. */
export default function RecordChoice({ type, title, projectId, linked, onLinked, onClose }: { type: RecordType; title: string; projectId: number; linked: readonly TaskRecord[]; onLinked: () => void; onClose: () => void }) {
  const { service, sort, hint, columns, read } = KINDS[type];
  const known = new Set(linked.filter(record => record.RecordType === type).map(record => record.RecordId));
  const link = async ([one]: Choice[]) => {
    onClose();
    if (!one) return;
    try {
      await ask('Tasks/Project/Link', { ProjectId: projectId, RecordType: type, RecordId: one.id });
      showToast(text('Linked'));
      onLinked();
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
  };
  return (
    <RecordPicker<Choice> open title={title} multiple={false} columns={columns} placeholder={text(hint)} keyOf={one => one.id} nameOf={one => one.name}
      blocked={one => (known.has(one.id) ? text('LinkedAlready') : undefined)}
      onLoad={async ({ search, skip, take }) => {
        const { Entities = [], TotalCount: total = 0 } = await ask<ListResponse<never>>(service, { ContainsText: search, Sort: sort, Skip: skip, Take: take });
        return { records: Entities.map(read), total };
      }}
      onChoose={chosen => void link(chosen)} onClose={onClose} />
  );
}
