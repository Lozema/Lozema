/** @jsxImportSource react */
import { arrowStep, daysBetween, formatDate, formatNumber, formatPercent, fromMoment, isRtl } from '@lozema/core';
import { lazy, Suspense, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { announce, EmptyState, Icon, MenuButton, SegmentedControl, Skeleton, useDateSettings, useReader, type MenuEntry } from '../index';
import { classes } from '../shared/styles';
import { circleOf, endsOf, isBroken, kindOf, pathOf, readLink, type GanttLink, type GanttLinksChange } from './links';
import { pullIn, type Pulled } from './pull';
import { columnsOf, DAY_WIDTH, isOff, linesOf, rangeOf, shiftedDays, STEPS, type GanttChange, type GanttScale, type GanttTask, type Line } from './tasks';
import { linkWords, useWords } from './ganttWords';

const LinksDialog = lazy(async () => ({ default: (await import('./LinksDialog')).LinksDialog }));

export interface GanttChartProps {
  /** What is planned, such as "Opening the new branch". */
  label: string;
  /** In the order in which they show. Those with a `parent` stand below it. */
  tasks: readonly GanttTask[];
  /** A task was given other dates. Give it back with them, or leave it as it was. The tasks after it are not moved: a line in red shows where that is needed. */
  onChange?: ((change: GanttChange) => void) | undefined;
  /** A task waits for others than before, or in another way. Give it back with them as its `after`. With it people link tasks from the menu of a row, or by pulling from one end of a bar to another. */
  onLinksChange?: ((change: GanttLinksChange) => void) | undefined;
  scale?: GanttScale | undefined;
  /** Shows the choice of the scale. */
  onScaleChange?: ((scale: GanttScale) => void) | undefined;
  /** Days on which nobody works: weekdays from 0 for Sunday, or single days such as `2026-12-25`. They are only drawn, and still count. A task can have its own. */
  daysOff?: readonly (number | string)[] | undefined;
  /** Everything can be read and nothing moved. Without `onChange` it is so too. */
  readOnly?: boolean | undefined;
  loading?: boolean | undefined;
  /** Said when there are no tasks. */
  empty?: string | undefined;
}

type Part = 'all' | 'start' | 'end';
interface Taken {
  line: Line;
  /** Pulled from the mark beside an end of the bar: a link starts there. */
  tie?: 'start' | 'end' | undefined;
  part: Part;
  sign: 1 | -1;
}
/** A link on its way: from an end of a bar to the pointer, or to the end of the bar under it. */
interface Tying {
  from: string;
  end: 'start' | 'end';
  x: number;
  y: number;
  to: { id: string; end: 'start' | 'end'; isCircle: boolean } | null;
}
/** The arrows are drawn as if a line were so high. The style sheet stretches them to the real height, which follows the size of the text. */
const ROW = 40;
const barIn = (row: Element | null | undefined) => row?.querySelector<HTMLElement>('[data-bar]');
const SCALES = ['days', 'weeks', 'months'] as const;

/** Tasks over time, with levels, progress and what waits for what. In a narrow place it is a list with dates. */
export function GanttChart({ label, tasks, onChange, onLinksChange, scale = 'weeks', onScaleChange, daysOff = [], readOnly = false, loading = false, empty }: GanttChartProps): ReactNode {
  const words = useWords();
  const reader = useReader();
  const id = useId();
  const { weekStart = 0, now, timeZone } = useDateSettings();
  const [present] = useState(() => new Date().toISOString());
  const today = fromMoment(now ?? present, timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone).date;
  const box = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [active, setActive] = useState<string>();
  const [wish, setWish] = useState<GanttChange | null>(null);
  const [tying, setTying] = useState<Tying | null>(null);
  const [linked, setLinked] = useState<string | null>(null);
  const lines = linesOf(tasks, closed);
  const width = DAY_WIDTH[scale];
  const canMove = !readOnly && onChange !== undefined;
  const mayMove = (line: Line) => canMove && !line.task.fixed && !line.hasMore;
  const canLink = !readOnly && onLinksChange !== undefined;
  const date = (day: string) => formatDate(day, reader);
  const span = ({ start, end }: { start: string; end: string }) => (start === end ? date(start) : `${date(start)} – ${date(end)}`);

  const wantsFocus = useRef(false);
  useLayoutEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    box.current?.querySelector<HTMLElement>('tr[tabindex="0"]')?.focus();
  });
  const go = (to: string) => {
    wantsFocus.current = true;
    setActive(to);
  };
  const change = (line: Line, next: { start: string; end: string }) => {
    if (next.start === line.start && next.end === line.end) return;
    onChange?.({ id: line.task.id, ...next });
    announce(`${line.task.text}: ${span(next)}`);
  };
  const moveBy = (line: Line, days: number, part: Part = 'all') => change(line, line.task.milestone && part !== 'all' ? line : shiftedDays(line, days, part));
  const inDays = (count: number) => new Intl.NumberFormat(`${reader.language}-u-nu-${reader.digits ?? 'latn'}`, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(count);
  const and = reader.language === 'ar' ? '، ' : ', ';
  /** What a task waits for in words, one sentence for each kind of link and first what its dates do not keep. */
  const waitsOf = (waits: Line['waits']): string[] => [true, false].flatMap(wrong => Object.entries(linkWords[reader.language]).flatMap(([kind, [kept, broken]]) => {
    const some = waits.filter(one => one.kind === kind && one.isBroken === wrong).map(({ text, days }) => (days ? `${text} (${(days > 0 ? words.apart : words.overlap).replace('#', inDays(Math.abs(days)))})` : text));
    return some.length ? [(wrong ? broken : kept).replace('#', () => some.join(and))] : [];
  }));
  const link = (line: { id: string; text: string }, after: readonly GanttLink[]) => {
    onLinksChange?.({ id: line.id, after });
    announce(words.linked.replace('#', () => line.text));
  };
  const toggle = (key: string) => {
    const next = new Set(closed);
    if (!next.delete(key)) next.add(key);
    setClosed(next);
  };

  const take = useEffectEvent((target: Element): Taken | null => {
    const mark = target.closest<HTMLElement>('[data-tie]');
    const tie = mark?.dataset['tie'] as Taken['tie'];
    const bar = mark ? barIn(mark.parentElement!) : target.closest<HTMLElement>('[data-bar]');
    const line = bar && lines.find(one => one.task.id === bar.dataset['bar']);
    if (line && tie) return canLink ? { line, tie, part: 'all', sign: isRtl(bar) ? -1 : 1 } : null;
    return line && mayMove(line) ? { line, part: line.task.milestone ? 'all' : ((target.closest<HTMLElement>('[data-end]')?.dataset['end'] ?? 'all') as Part), sign: isRtl(bar) ? -1 : 1 } : null;
  });
  const last = useRef<GanttChange | null>(null);
  /* The bar in the row under the pointer, and the nearer one of its ends. */
  const over = (id_: string, sign: 1 | -1, { x: left, y: top }: Pulled): Tying['to'] => {
    const bar = barIn(document.elementFromPoint(left, top)?.closest('tr'));
    const to = bar?.dataset['bar'];
    if (to === undefined || to === id_ || !box.current?.contains(bar!)) return null;
    const { left: start, width: wide } = bar!.getBoundingClientRect();
    return { id: to, end: (left - start - wide / 2) * sign < 0 ? 'start' : 'end', isCircle: circleOf(tasks, to).has(id_) };
  };
  const lastTie = useRef<Tying | null>(null);
  const pulled = useEffectEvent(({ line, part, sign, tie }: Taken, by: Pulled) => {
    if (tie) {
      const marks = box.current!.querySelector('.lz-gantt-marks')!.getBoundingClientRect();
      lastTie.current = { from: line.task.id, end: tie, x: sign > 0 ? by.x - marks.left : marks.right - by.x, y: ((by.y - marks.top) / marks.height) * lines.length * ROW, to: over(line.task.id, sign, by) };
      setTying(lastTie.current);
      return;
    }
    last.current = { id: line.task.id, ...shiftedDays(line, Math.round((sign * by.dx) / width), part) };
    setWish(last.current);
  });
  const ended = useEffectEvent(({ line, tie }: Taken, isDropped: boolean) => {
    if (tie) {
      const to = lastTie.current?.to;
      lastTie.current = null;
      setTying(null);
      const own = to && tasks.find(task => task.id === to.id);
      if (!isDropped || !own) return;
      if (to.isCircle) {
        announce(words.circle.replace('#', () => own.text).replace('$', () => line.task.text));
        return;
      }
      const [before, kind] = [(own.after ?? []).map(readLink), kindOf(tie, to.end)];
      if (!before.some(one => one.id === line.task.id && one.kind === kind)) link(own, [...before, { id: line.task.id, kind }]);
      return;
    }
    const { current } = last;
    last.current = null;
    setWish(null);
    if (!isDropped) announce(words.undone.replace('#', line.task.text));
    else if (current) change(line, { start: current.start, end: current.end });
  });
  const isShown = !loading && lines.length > 0;
  const canPull = canMove || canLink;
  useEffect(() => (isShown && canPull && box.current ? pullIn<Taken>(box.current, { take: target => take(target), onPull: (taken, by) => pulled(taken, by), onEnd: (taken, isDropped) => ended(taken, isDropped) }) : undefined), [isShown, canPull]);

  if (loading) return <Skeleton shape="list" />;
  if (!lines.length) return <EmptyState kind="noData" title={empty ?? words.noTasks} />;

  const range = rangeOf(lines, scale, weekStart);
  const x = (day: string) => daysBetween(range.from, day) * width;
  const total = (daysBetween(range.from, range.to) + 1) * width;
  const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
  const named = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));
  const titleOf = (day: string, step: 'day' | 'week' | 'month' | 'year') => (step === 'year' ? named(day, { year: 'numeric' }) : step === 'month' ? named(day, scale === 'months' ? { month: 'short' } : { month: 'long', year: 'numeric' }) : formatNumber(Number(day.slice(8)), reader));
  const [upper, lower] = STEPS[scale];
  const at = new Map(lines.map((line, index) => [line.task.id, index]));
  const current = active !== undefined && at.has(active) ? active : lines[0]!.task.id;
  const shown = (line: Line) => (wish?.id === line.task.id ? wish : line);
  /* Rows below each other with the same free days share one mark for each day. */
  const free = scale === 'months' ? [] : lines.reduce<{ days: readonly (number | string)[]; from: number; rows: number }[]>((all, { task }, index) => {
    const days = task.daysOff ?? daysOff;
    const before = all.at(-1);
    return before && before.days.join() === days.join() ? [...all.slice(0, -1), { ...before, rows: before.rows + 1 }] : [...all, { days, from: index, rows: 1 }];
  }, []);
  const single = free.length ? columnsOf(range, 'day', weekStart) : [];
  /** An end of a bar on the picture, in pixels. */
  const endOf = (index: number, end: 'start' | 'end') => {
    const line = lines[index]!;
    const day = shown(line)[end];
    const inset = line.task.milestone ? width / 2 - 8 : 0;
    return { ...(end === 'end' ? { x: x(day) + width - inset, side: 1 as const } : { x: x(day) + inset, side: -1 as const }), y: index * ROW + ROW / 2 };
  };
  const dated = (line: Line) => ({ ...shown(line), isMark: line.task.milestone });
  const links = lines.flatMap((line, index) => line.waits.flatMap(one => {
    const from = at.get(one.id);
    if (from === undefined) return [];
    const [first, own] = endsOf(one.kind);
    return [{ key: `${one.id} ${one.kind} ${line.task.id}`, isWrong: isBroken(one, dated(lines[from]!), dated(line)), path: pathOf(endOf(from, first), endOf(index, own), ROW) }];
  }));
  if (tying && at.has(tying.from)) {
    const [from, to] = [endOf(at.get(tying.from)!, tying.end), tying.to && at.get(tying.to.id)];
    links.push({ key: 'new', isWrong: tying.to?.isCircle ?? false, path: tying.to && to != null ? pathOf(from, endOf(to, tying.to.end), ROW) : `M${from.x} ${from.y}L${tying.x} ${tying.y}` });
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, line: Line, index: number) => {
    if (event.ctrlKey || event.metaKey || (event.target as Element).closest('[role=menu]')) return;
    const sideways = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    if (event.altKey) {
      if (!sideways || !mayMove(line)) return;
      event.preventDefault();
      moveBy(line, sideways, event.shiftKey ? 'end' : 'all');
      return;
    }
    const to = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? lines.length - 1 : null;
    if (to !== null) {
      event.preventDefault();
      go(lines[Math.max(0, Math.min(lines.length - 1, to))]!.task.id);
    } else if (sideways && line.hasMore && (sideways > 0) === closed.has(line.task.id)) {
      event.preventDefault();
      toggle(line.task.id);
    } else if (sideways < 0 && line.task.parent !== undefined && at.has(line.task.parent)) {
      event.preventDefault();
      go(line.task.parent);
    }
  };
  const menuOf = (line: Line): MenuEntry[] => [
    ...(mayMove(line) ? [
      { text: words.dayEarlier, icon: 'back' as const, onSelect: () => moveBy(line, -1) },
      { text: words.dayLater, icon: 'next' as const, onSelect: () => moveBy(line, 1) },
      ...(line.task.milestone ? [] : [
        { text: words.dayLonger, icon: 'plus' as const, onSelect: () => moveBy(line, 1, 'end') },
        { text: words.dayShorter, icon: 'arrow' as const, disabled: line.start === line.end, onSelect: () => moveBy(line, -1, 'end') },
      ]),
    ] : []),
    ...(canLink ? [{ text: words.links, onSelect: () => setLinked(line.task.id) }] : []),
  ];
  return (
    <section className="lz-gantt" aria-labelledby={id}>
      <div className="lz-plan-head">
        <h2 id={id}>{label}</h2>
        {onScaleChange ? <SegmentedControl label={words.scale} value={scale} onChange={onScaleChange} items={SCALES.map(value => ({ value, text: words[value] }))} /> : null}
      </div>
      <div ref={box} className={classes('lz-gantt-box', (wish ?? tying) && 'lz-plan-busy')} style={{ '--lz-width': `${total}px` }}>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- the pattern for rows with levels: a table whose rows open */}
        <table role="treegrid" aria-labelledby={id} aria-readonly={!canMove}>
          <thead>
            <tr>
              <th scope="col">{words.task}</th>
              <th scope="col" className="lz-gantt-dates"><div>{words.dates}</div></th>
              <td className="lz-gantt-time" aria-hidden="true">
                {[upper, lower].map(step => <div key={step}>{columnsOf(range, step, weekStart).map(({ day, days }) => <span key={day} style={{ '--lz-width': `${days * width}px` }}>{days * width < 18 ? '' : titleOf(day, step)}</span>)}</div>)}
              </td>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const { task, hasMore, level, progress, waits } = line;
              const { start, end } = shown(line);
              const isOpen = !closed.has(task.id);
              const wrong = waits.some(one => one.isBroken);
              const without = task.daysOff ? columnsOf({ from: start, to: end }, 'day', weekStart).filter(({ day }) => isOff(day, task.daysOff!)).length : 0;
              const notes = [task.milestone ? words.milestone : formatPercent(progress / 100, reader), without ? words.without.replace('#', inDays(without)) : '', ...waitsOf(waits)].filter(Boolean);
              const stop = task.id === current ? 0 : -1;
              return (
                <tr key={task.id} aria-level={level} aria-expanded={hasMore ? isOpen : undefined} tabIndex={stop} aria-keyshortcuts={mayMove(line) ? 'Alt+ArrowLeft Alt+ArrowRight' : undefined} onFocus={() => setActive(task.id)} onKeyDown={event => onKeyDown(event, line, index)}>
                  <th scope="row" style={{ '--lz-value': level - 1 }}>
                    <div>
                      {hasMore ? <button type="button" className="lz-gantt-fold" tabIndex={-1} aria-label={(isOpen ? words.close : words.show).replace('#', task.text)} onClick={() => toggle(task.id)}><Icon name={isOpen ? 'down' : 'next'} /></button> : <span className="lz-gantt-fold" />}
                      <span className="lz-gantt-name" title={task.text}>{task.href ? <a href={task.href} tabIndex={stop}><bdi>{task.text}</bdi></a> : <bdi>{task.text}</bdi>}</span>
                      {wrong ? <span className="lz-gantt-wrong"><Icon name="alert" /></span> : null}
                      {mayMove(line) || canLink ? <MenuButton icon="calendar" iconOnly variant="quiet" size="sm" tabIndex={stop} label={words.menu.replace('#', task.text)} items={menuOf(line)} /> : null}
                    </div>
                  </th>
                  {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- its words stand in it: the dates, the progress and what it waits for */}
                  <td className="lz-gantt-dates"><div><bdi className="lz-num">{span({ start, end })}</bdi><span className="lz-muted">{notes.join(' · ')}</span></div></td>
                  <td className="lz-gantt-track" aria-hidden="true">
                    <div
                      data-bar={task.id}
                      title={[task.text, span({ start, end }), ...notes].join('\n')}
                      className={classes('lz-gantt-bar', hasMore && 'lz-gantt-sum', task.milestone && 'lz-gantt-mark', task.tone && task.tone !== 'neutral' && `lz-plan-${task.tone}`, mayMove(line) && 'lz-gantt-free', wish?.id === task.id && 'lz-gantt-wish')}
                      style={{ '--lz-min': `${endOf(index, 'start').x}px`, '--lz-width': task.milestone ? undefined : `${Math.max(8, (daysBetween(start, end) + 1) * width)}px`, '--lz-value': `${progress}%` }}
                    >
                      {task.milestone ? null : <span className="lz-gantt-done" />}
                      {mayMove(line) && !task.milestone ? <><span data-end="start" /><span data-end="end" /></> : null}
                    </div>
                    {canLink ? (['start', 'end'] as const).map(side => <span key={side} data-tie={side} className="lz-gantt-tie" style={{ '--lz-min': `${endOf(index, side).x}px` }} />) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="lz-gantt-marks" aria-hidden="true" style={{ '--lz-height': lines.length }}>
          {free.map(({ days: own, from, rows }) => single.filter(({ day }) => isOff(day, own)).map(({ day }) => <span key={`${from} ${day}`} className="lz-gantt-off" style={{ '--lz-min': `${x(day)}px`, '--lz-width': `${width}px`, '--lz-row': from, '--lz-height': rows }} />))}
          {today >= range.from && today <= range.to ? <span className="lz-gantt-today" style={{ '--lz-min': `${x(today) + width / 2}px` }} /> : null}
          <svg viewBox={`0 0 ${total} ${lines.length * ROW}`} preserveAspectRatio="none">
            <defs>{['next', 'late'].map(kind => <marker key={kind} id={`${id}-${kind}`} className={classes(kind === 'late' && 'lz-gantt-late')} viewBox="0 0 6 6" refX="6" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" /></marker>)}</defs>
            {links.map(({ key, isWrong, path }) => <path key={key} d={path} className={classes(isWrong && 'lz-gantt-late')} markerEnd={`url(#${id}-${isWrong ? 'late' : 'next'})`} />)}
          </svg>
        </div>
      </div>
      {linked !== null && at.has(linked) ? <Suspense><LinksDialog task={lines[at.get(linked)!]!.task} tasks={tasks} onClose={() => setLinked(null)} onSave={after => { setLinked(null); link(lines[at.get(linked)!]!.task, after); }} /></Suspense> : null}
    </section>
  );
}
