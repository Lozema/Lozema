/** @jsxImportSource react */
import { EventCalendar, useCalendarEdit, type CalendarEditOptions, type EventCalendarProps } from '@lozema/react/event-calendar';

/** The calendar itself, in a file of its own because it is the heaviest part of the page. */
export default function Board({ mayMove, onMove, onCreate, ...props }: Omit<EventCalendarProps, 'edit'> & Omit<CalendarEditOptions, 'events'>) {
  const edit = useCalendarEdit({ events: props.events, mayMove, onMove, onCreate });
  return <EventCalendar {...props} edit={edit} />;
}
