/** @jsxImportSource react */
import { GroupingBar, type GridField } from '@lozema/react/grid-tools';
import type { ComponentProps } from 'react';
import ViewsMenu from './ViewsMenu.tsx';
import { toStored } from './words.ts';

/* The controls above a list that take conditions. A page loads them beside the list, so that the list does not wait. */
export { QueryBar } from '@lozema/react/grid-tools';
export { readTyped } from './words.ts';

export function ListViews({ fields, shown, tidy, ...more }: { fields: readonly GridField[] } & ComponentProps<typeof ViewsMenu>) {
  return <ViewsMenu shown={{ ...shown, address: toStored(shown.address, fields) }} tidy={address => toStored(tidy(address), fields)} {...more} />;
}

export function ListGroups({ columns, value, onChange }: { columns: readonly { id: string; title: string }[]; value: readonly string[]; onChange: (groups: string[]) => void }) {
  return <GroupingBar columns={[...columns]} value={value} max={2} canDrop={false} onChange={onChange} />;
}
