/* The Gantt chart alone: `import { GanttChart } from '@lozema/react/gantt'`. A page without a scheduler loads half as much with it.
   The page also loads the styles: `lozema-planning.css`, or `@lozema/core/planning.css`. */
export { GanttChart, type GanttChartProps } from './GanttChart';
export type { GanttLink, GanttLinkKind, GanttLinksChange } from './links';
export type { GanttChange, GanttScale, GanttTask } from './tasks';
