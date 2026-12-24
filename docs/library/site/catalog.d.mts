import type { IconName } from '@lozema/core';

type Both = Record<'ar' | 'en', string>;
export interface CatalogPart extends Both {
  name: string;
  use: Both;
}
export interface CatalogGroup extends Both {
  id: string;
  icon: IconName;
  /** The package that brings the components. */
  from: string;
  /** Files in tests/browser, without their ending. */
  tests: string[];
  parts: CatalogPart[];
}
export const groups: CatalogGroup[];
export const parts: (CatalogPart & { group: CatalogGroup })[];
export const tall: ReadonlySet<string>;
