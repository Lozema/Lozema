/* A chart that people put together themselves. A file of its own: `import { ChartExplorer } from '@lozema/react/chart-explorer'`.
   Its styles are in `lozema-chart-explorer.css`, or `@lozema/core/chart-explorer.css`, and need those of charts, chart-frame, advanced-data and heatmap. */
export { ChartExplorer, type ChartExplorerProps, type ExploreQuestion } from './Explorer';
export { readExploration, type Exploration, type ExploreDimension, type ExploreKind, type ExploreMeasure, type ExploreRow } from './kinds';
