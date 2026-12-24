/** @jsxImportSource react */
import { Button, StatusDot } from '@lozema/react';
import { EventCalendar, useCalendarEdit, type CalendarEditOptions, type CalendarEvent, type EventCalendarProps } from '@lozema/react/event-calendar';
import { Facts, PriorityMark, TaskNumber, text as shared } from '../parts.tsx';
import type { CalendarItem } from './events.ts';
import { text } from './words.ts';

export interface BoardProps extends Omit<EventCalendarProps, 'edit' | 'more'>, Omit<CalendarEditOptions, 'events'> {
  itemOf: (event: CalendarEvent) => CalendarItem | undefined;
  onDates: (item: CalendarItem) => void;
  onAct: (service: string, item: CalendarItem, done?: string) => void;
  repeats: string;
}

/** The calendar itself and what a task on it says when it is opened, in a file of its own because it is the heaviest part of the page. */
export default function Board({ mayMove, onMove, onCreate, itemOf, onDates, onAct, repeats, ...props }: BoardProps) {
  const edit = useCalendarEdit({ events: props.events, mayMove, onMove, onCreate });
  const more = (event: CalendarEvent, close: () => void) => {
    const item = itemOf(event);
    if (!item) return null;
    const then = (run: () => void) => () => { close(); run(); };
    return (
      <>
        <Facts>
          <TaskNumber id={item.TaskId} />
          {item.StatusName ? <span>{item.StatusName}</span> : null}
          {item.ProjectName ? <bdi>{item.ProjectName}</bdi> : null}
          {item.AssigneeName ? <bdi>{item.AssigneeName}</bdi> : null}
        </Facts>
        {item.Priority === 'none' ? null : <PriorityMark priority={item.Priority} />}
        {item.Repeats && !item.Planned && event.sign?.text !== repeats ? <StatusDot tone="info">{repeats}</StatusDot> : null}
        <p><a href={`?task=${item.TaskId}`} onClick={close}>{shared('Open')}</a></p>
        <div className="task-buttons">
          {mayMove?.(event) ? <Button size="sm" icon="calendar" onClick={then(() => onDates(item))}>{text('Dates')}</Button> : null}
          {item.Planned && item.MayEdit ? <>
            <Button size="sm" onClick={then(() => onAct('Tasks/Recurrence/MakeEarly', item, text('Made')))}>{text('Make')}</Button>
            <Button size="sm" variant="quiet" onClick={then(() => onAct('Tasks/Recurrence/Skip', item))}>{text('Skip')}</Button>
          </> : null}
        </div>
      </>
    );
  };
  return <EventCalendar {...props} edit={edit} more={more} />;
}
