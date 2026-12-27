/* Lists that the server describes. A file of its own: `import { SmartTable, useSmartData } from '@lozema/react/smart-data'`.
   The page also loads the styles `lozema-smart-data.css`, and those of what they are made of:
   `lozema-simple-table.css`, `lozema-filter-set.css`, `lozema-advanced-data.css`, `lozema-grid-panels.css`,
   and `lozema-content.css` for the list. */
export type { Criteria } from '../conditions/criteria';
export type { SmartChoice } from '../description/shown';
export type { DescribedData, DescribedField } from '../description/types';
export type { SmartFrameProps, SmartViews } from './SmartFrame';
export { SmartList, type SmartListProps } from './SmartList';
export { SmartTable, type SmartTableProps } from './SmartTable';
export { useSmartData, type SmartAnswer, type SmartData, type SmartDataOptions, type SmartRequest, type SmartView } from './useSmartData';
