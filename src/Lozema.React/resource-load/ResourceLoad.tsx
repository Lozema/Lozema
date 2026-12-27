/** @jsxImportSource react */
import { addDays, formatDate, formatNumber, formatPercent, type Language } from '@lozema/core';
import { useId, useMemo, useState, type ReactNode, type UIEvent } from 'react';
import { EmptyState, Icon, Skeleton, useDateSettings, useReader } from '../index';
import { columnsOf, DAY_WIDTH, linesOf, rangeOf, STEPS, type Column, type GanttScale, type GanttTask } from '../planning/tasks';
import { classes } from '../shared/styles';
import { loadOf, sumOf, type LoadPerson, type LoadWork, type PersonLoad, type TaskLoad } from './load';

/* `#` and `$` stand for names, numbers or dates. */
const words = {
  ar: { person: 'الشخص', none: 'لا أشخاص بعد', noTasks: 'لا مهام بعد', work: 'العمل: #', over: 'عمل فوق الوقت المتاح في #', overMany: 'عمل فوق الوقت المتاح: #، بدءًا من $', noDay: 'لا أيام عمل في مدة: #', off: 'بلا عمل', free: 'متاح', much: 'فوق المتاح', muchDays: 'فوق المتاح: #', week: 'أسبوع #', show: 'إظهار مهام: #', close: 'طي مهام: #', and: '، ' },
  en: { person: 'Person', none: 'No people yet', noTasks: 'No tasks yet', work: 'Work: #', over: 'More work than time on #', overMany: 'More work than time: #, first on $', noDay: 'No working day in the time of: #', off: 'Off', free: 'Free', much: 'More than the time', muchDays: 'More than the time: #', week: 'Week of #', show: 'Show the tasks of: #', close: 'Close the tasks of: #', and: ', ' },
} satisfies Record<Language, Record<string, string>>;

export interface ResourceLoadProps {
  /** What it is about, such as "Work of the team". */
  label: string;
  /** In the order in which they show. `hours` is the length of a working day, `daysOff` takes the place of the days of the plan. */
  people: readonly LoadPerson[];
  /** The same as those of the Gantt chart. */
  tasks: readonly GanttTask[];
  /** Who works on which task, and how much. */
  work: readonly LoadWork[];
  /** How wide one day is. */
  scale?: GanttScale | undefined;
  /** Days on which nobody works: weekdays from 0 for Sunday, or single days such as `2026-12-25`. They count as no time. */
  daysOff?: readonly (number | string)[] | undefined;
  /** The `GanttChart` of the same tasks, with the same `scale`. It stands above, and both scroll together. */
  children?: ReactNode;
  /** The numbers are on their way. */
  loading?: boolean | undefined;
  /** Said when there are no people. */
  empty?: string | undefined;
}

/** The Gantt chart and the load show the same days below each other. */
const together = (event: UIEvent<HTMLElement>) => {
  const own = event.target as Element;
  if (!own.matches('.lz-gantt-box, .lz-load-box')) return;
  for (const other of event.currentTarget.querySelectorAll('.lz-gantt-box, .lz-load-box')) if (other !== own && Math.abs(other.scrollLeft - own.scrollLeft) >= 1) other.scrollLeft = own.scrollLeft;
};

/** How much work people have on each day, and who has more than time for it. Alone, or below the Gantt chart of the same tasks. */
export function ResourceLoad({ label, people, tasks, work, scale = 'weeks', daysOff, children, loading = false, empty }: ResourceLoadProps) {
  const reader = useReader();
  const own = words[reader.language];
  const id = useId();
  const { weekStart = 0 } = useDateSettings();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const loads = useMemo(() => loadOf({ people, tasks, work, daysOff }), [people, tasks, work, daysOff]);
  const range = useMemo(() => {
    const lines = linesOf(tasks, new Set());
    return lines.length ? rangeOf(lines, scale, weekStart) : null;
  }, [tasks, scale, weekStart]);

  const date = (day: string) => formatDate(day, reader);
  const unit = (count: number, of: 'day' | 'hour', unitDisplay: 'long' | 'narrow') => new Intl.NumberFormat(`${reader.language}-u-nu-${reader.digits ?? 'latn'}`, { style: 'unit', unit: of, unitDisplay, maximumFractionDigits: 1 }).format(count);
  const total = (hours: ReadonlyMap<string, number>) => own.work.replace('#', unit([...hours.values()].reduce((sum, one) => sum + one, 0), 'hour', 'long'));
  const overOf = ({ over }: PersonLoad) => (over.length > 1 ? own.overMany.replace('#', unit(over.length, 'day', 'long')).replace('$', date(over[0]!)) : own.over.replace('#', date(over[0]!)));
  const toggle = (key: string) => {
    const next = new Set(open);
    if (!next.delete(key)) next.add(key);
    setOpen(next);
  };

  const [upper, step] = STEPS[scale];
  const columns = range ? columnsOf(range, step, weekStart) : [];
  const width = DAY_WIDTH[scale];
  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  const named = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));
  /** What a column is called when it is read out. */
  const fullName = (day: string) => (step === 'month' ? named(day, { month: 'long', year: 'numeric' }) : step === 'week' ? own.week.replace('#', date(day)) : named(day, { weekday: 'long', day: 'numeric', month: 'long' }));

  const cellOf = (load: PersonLoad, { day, days }: Column) => {
    const { hours, time, over } = sumOf(load, day, days);
    if (!time) return <td key={day} className="lz-load-off"><span className="lz-sr">{own.off}</span></td>;
    if (!hours) return <td key={day}><span className="lz-sr">{own.free}</span></td>;
    return (
      <td key={day} className={classes('lz-load-has', over > 0 && 'lz-load-over')} style={{ '--lz-value': `${Math.min(100, (hours / time) * 100)}%` }}>
        {over && days > 1 ? <Icon name="alert" size={16} /> : null}
        <bdi className="lz-num">{formatPercent(Math.round((hours / time) * 100) / 100, reader)}</bdi>
        {over ? <span className="lz-sr"> {days > 1 ? own.muchDays.replace('#', unit(over, 'day', 'long')) : own.much}</span> : null}
      </td>
    );
  };
  const partOf = ({ hours }: TaskLoad, { day, days }: Column) => {
    const sum = Array.from({ length: days }, (_, at) => hours.get(addDays(day, at)) ?? 0).reduce((all, one) => all + one, 0);
    return <td key={day}>{sum ? <bdi className="lz-num">{unit(sum, 'hour', 'narrow')}</bdi> : <span className="lz-sr">{unit(0, 'hour', 'long')}</span>}</td>;
  };

  return (
    <section className="lz-load" aria-labelledby={id} onScrollCapture={together}>
      {children}
      <h2 id={id}>{label}</h2>
      {loading ? <Skeleton shape="list" /> : !people.length || !range ? <EmptyState kind="noData" title={people.length ? own.noTasks : empty ?? own.none} /> : (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard
        <section className="lz-load-box" tabIndex={0} aria-labelledby={id}>
          <table aria-labelledby={id}>
            <colgroup><col />{columns.map(({ day, days }) => <col key={day} style={{ '--lz-width': `${days * width}px` }} />)}</colgroup>
            <thead>
              {/* The Gantt chart above says the months already. */}
              {children ? null : (
                <tr aria-hidden="true">
                  {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the empty corner of a row that is not read out */}
                  <td />
                  {columnsOf(range, upper, weekStart).map(({ day, days }) => <Upper key={day} columns={columns} from={day} days={days}>{named(day, upper === 'year' ? { year: 'numeric' } : { month: 'long', year: 'numeric' })}</Upper>)}
                </tr>
              )}
              <tr>
                <th scope="col">{own.person}</th>
                {columns.map(({ day }) => <th key={day} scope="col"><span className="lz-sr">{fullName(day)}</span><span aria-hidden="true">{step === 'month' ? named(day, { month: 'short' }) : formatNumber(Number(day.slice(8)), reader)}</span></th>)}
              </tr>
            </thead>
            {loads.map(load => {
              const { person } = load;
              const isOpen = open.has(person.id);
              const lost = load.tasks.filter(task => !task.hours.size).map(task => task.text);
              return (
                <tbody key={person.id}>
                  <tr>
                    <th scope="row">
                      <div>
                        {load.tasks.length ? <button type="button" className="lz-load-fold" aria-expanded={isOpen} aria-label={(isOpen ? own.close : own.show).replace('#', () => person.text)} onClick={() => toggle(person.id)}><Icon name={isOpen ? 'down' : 'next'} /></button> : <span className="lz-load-fold" />}
                        <div>
                          <bdi>{person.text}</bdi>
                          <p className="lz-muted">{[person.note, total(load.hours)].filter(Boolean).join(' · ')}</p>
                          {load.over.length ? <p className="lz-load-much"><Icon name="alert" size={16} /> {overOf(load)}</p> : null}
                          {lost.length ? <p className="lz-load-much"><Icon name="alert" size={16} /> {own.noDay.replace('#', () => lost.join(own.and))}</p> : null}
                        </div>
                      </div>
                    </th>
                    {columns.map(column => cellOf(load, column))}
                  </tr>
                  {isOpen ? load.tasks.map(task => (
                    <tr key={task.id} className="lz-load-task">
                      <th scope="row"><bdi>{task.text}</bdi><p className="lz-muted">{[task.start === task.end ? date(task.start) : `${date(task.start)} – ${date(task.end)}`, total(task.hours)].join(' · ')}</p></th>
                      {columns.map(column => partOf(task, column))}
                    </tr>
                  )) : null}
                </tbody>
              );
            })}
          </table>
        </section>
      )}
    </section>
  );
}

/** A month or a year above the columns that start in it. */
function Upper({ columns, from, days, children }: { columns: readonly Column[]; from: string; days: number; children: ReactNode }) {
  const end = addDays(from, days);
  const count = columns.filter(({ day }) => day >= from && day < end).length;
  return count ? <td colSpan={count}>{children}</td> : null;
}
