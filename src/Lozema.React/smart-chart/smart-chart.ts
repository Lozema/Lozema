/* A chart that the server describes. A file of its own: `import { SmartChart } from '@lozema/react/smart-chart'`.
   Its data comes from `useSmartData` of `@lozema/react/smart-data`. The page also loads the styles of `ChartExplorer`. */
export type { Exploration } from '../chart-explorer/chart-explorer';
export type { ChartPart, ChartQuestion } from '../description/types';
export { SmartChart, type SmartChartProps, type SmartChartRow, type SmartQuestion } from './SmartChart';
