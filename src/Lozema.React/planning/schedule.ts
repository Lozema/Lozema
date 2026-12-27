/* The scheduler alone: `import { Scheduler } from '@lozema/react/scheduler'`. A page without a Gantt chart loads half as much with it.
   The page also loads the styles: `lozema-planning.css`, or `@lozema/core/planning.css`. */
export { Scheduler, type SchedulerProps } from './Scheduler';
export type { SchedulerChange, SchedulerDay, SchedulerEvent, SchedulerPeriod, SchedulerRow, SchedulerView, SchedulerWork } from './hours';
