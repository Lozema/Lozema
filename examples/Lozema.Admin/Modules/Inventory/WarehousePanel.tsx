/** @jsxImportSource react */
import type { DescribedData } from '@lozema/react/metadata';
import { FormPanel } from '../Shared/FormPanel.tsx';
import { valuesOf } from '../Shared/forms.ts';
import { nameOf, text, type Warehouse } from './warehouses.ts';

/** Without a warehouse it adds one. The fields stand in `WarehouseRow`. */
export function WarehousePanel({ one, ...panel }: { description: DescribedData; one: Warehouse | null; onSaved: () => void; onClose: () => void }) {
  return (
    <FormPanel {...panel} title={one ? nameOf(one) : text('Add')} service="Inventory/Warehouse" one={one && { id: one.WarehouseId, version: one.Version }} words={{ save: text('Save'), saved: text('WarehouseSaved') }}
      values={valuesOf(panel.description, one)} />
  );
}
