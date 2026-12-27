/* A card from JSON, for a dashboard that others add to. A file of its own: `import { ConfigurableCard } from '@lozema/react/configurable-card'`.
   The page also loads the styles of the kinds that it uses: `lozema-content.css` for all of them, `lozema-charts.css` for figures and charts,
   `lozema-simple-table.css` for tables, `lozema-calendar-parts.css` for calendars. */
export { readCard, safeAddress, type CalendarCardData, type CardData, type ChartCard, type FigureCard, type ListCard, type ReadCard, type TableCard, type TimelineCard } from './cards';
export { ConfigurableCard, type ConfigurableCardProps } from './ConfigurableCard';
