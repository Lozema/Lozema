/** @jsxImportSource react */
import { addDays, arrowStep, daysBetween, formatDate, formatLongDate, formatNumber, isRtl } from '@lozema/core';
import { Badge, Icon, RowActions, type MenuEntry } from '@lozema/react';
import { LinkLines } from '@lozema/react/charts';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { reader } from '../../Shared/page.tsx';
import { dayOffOf, type DaysOff } from '../Calendar/events.ts';
import { number, text as shared } from '../parts.tsx';
import { spanOf, type Line, type Link, type Row, type Span } from './plan.ts';
import { columnsOf, DAY_WIDTH, pathOf, placeOf, rangeOf, runsOff, TIERS, type Column, type Scale } from './scale.ts';
import { text } from './words.ts';

export interface GanttProps {
  rows: readonly Row[];
  links: readonly Link[];
  scale: Scale;
  first: string | undefined;
  last: string | undefined;
  today: string;
  daysOff: DaysOff;
  /** Work days that each task can be late. A task without one is not calculated. */
  slack: ReadonlyMap<number, number> | null;
  hasBaseline: boolean;
  /** Without the time, for a phone and for whoever wants to read only. */
  isList: boolean;
  onToggle: (id: string) => void;
  /** Somebody gave the bar another place. The caller asks what follows from it. While it is `held`, the bar stays there. */
  onMove: (task: Line, span: Span) => void;
  held: { id: number; span: Span } | null;
  /** The last lines that are there come into sight. */
  onEnd: () => void;
  menuOf: (task: Line) => MenuEntry[];
  /** Changes when the page should bring today into sight again. */
  goToday: number;
}
interface Draft { task: Line; span: Span; isKeys: boolean }
type Part = 'all' | 'start' | 'end';

const ROW = 40;
const LIST_ROW = 64;
/* So many more lines and pixels are drawn on each side that a short scroll needs nothing new. */
const MORE_ROWS = 8;
const MORE_WIDTH = 600;
const SLACK = 4;
const EDGE = 40;

const locale = `${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-gregory-nu-${reader.digits ?? 'latn'}`;
const formats = new Map<string, Intl.DateTimeFormat>();
const named = (day: string, options: Intl.DateTimeFormatOptions) => {
  const key = JSON.stringify(options);
  const format = formats.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  formats.set(key, format);
  return format.format(new Date(`${day}T00:00Z`));
};
const TITLES: Record<(typeof TIERS)[Scale][number], (day: string, scale: Scale) => string> = {
  day: day => formatNumber(Number(day.slice(8)), reader),
  week: day => named(day, { day: 'numeric', month: 'short' }),
  month: (day, scale) => named(day, scale === 'months' ? { month: 'short' } : { month: 'long', year: 'numeric' }),
  quarter: day => text('Quarter', formatNumber(Math.ceil(Number(day.slice(5, 7)) / 3), reader)),
  year: day => day.slice(0, 4),
};
const dayText = (day: string) => formatDate(day, reader);
const spanText = (span: Span | null) => (!span ? text('NoDates') : span.first === span.last ? dayText(span.first) : `${dayText(span.first)} – ${dayText(span.last)}`);
/** Moves the whole of it, or one end that never passes the other. */
const shifted = ({ first, last }: Span, days: number, part: Part): Span => {
  if (part === 'all') return { first: addDays(first, days), last: addDays(last, days) };
  if (part === 'start') { const to = addDays(first, days); return { first: to > last ? last : to, last }; }
  const to = addDays(last, days);
  return { first, last: to < first ? first : to };
};

interface LineProps {
  row: Row;
  at: number;
  range: Span;
  scale: Scale;
  isList: boolean;
  isActive: boolean;
  /** Where the bar is now, when somebody is moving it. */
  span: Span | null;
  isMoved: boolean;
  slack: number | undefined;
  hasBaseline: boolean;
  onToggle: (id: string) => void;
  menuOf: (task: Line) => MenuEntry[];
}

/** One line: what a list would show, and the bar beside it. Drawn again only when something of it changes. */
const GanttLine = memo(function GanttLine({ row, at, range, scale, isList, isActive, span, isMoved, slack, hasBaseline, onToggle, menuOf }: LineProps) {
  const stop = isActive ? 0 : -1;
  const place = (one: Span) => { const { from, to } = placeOf(one, range, scale); return { '--lz-min': `${from}px`, '--lz-width': `${to - from}px` }; };
  if (row.kind === 'group') return (
    <tr className="gantt-row gantt-group" style={{ '--lz-row': at }} data-id={row.id} aria-level={1} aria-rowindex={at + 1} aria-expanded={!row.isClosed} tabIndex={stop}>
      <td className="gantt-name">
        <button type="button" className="task-fold" tabIndex={-1} aria-expanded={!row.isClosed} aria-label={row.name} onClick={() => onToggle(row.id)}><Icon name="down" /></button>
        <strong><bdi>{row.name}</bdi></strong> <span className="lz-num task-count">{number(row.count)}</span>
      </td>
    </tr>
  );
  if (row.kind === 'milestone') {
    const day = row.part.DueDate!.slice(0, 10);
    return (
      <tr className="gantt-row" style={{ '--lz-row': at }} data-id={row.id} aria-level={row.level} aria-rowindex={at + 1} tabIndex={stop}>
        <td className="gantt-name" style={{ '--lz-value': row.level - 1 }}><span className="task-fold" /><Icon name="star" /><bdi className="gantt-title">{row.part.Name}</bdi></td>
        <td className={isList ? 'gantt-dates' : 'lz-sr'}>{dayText(day)}{row.part.CompletedDate ? ` · ${text('Reached')}` : ''}</td>
        {isList ? null : <td className="gantt-track" aria-hidden="true"><div className="gantt-bar gantt-milestone" data-done={row.part.CompletedDate ? '' : undefined} style={place({ first: day, last: day })} title={`${row.part.Name}: ${dayText(day)}`} /></td>}
      </tr>
    );
  }
  const { task } = row;
  const isCritical = slack !== undefined && slack <= 0;
  const baseline = hasBaseline ? spanOf(task.BaselineStart, task.BaselineDue) : null;
  const isDone = task.State === 'done' || task.State === 'cancelled';
  const kind = task.Kind === 'milestone' ? 'gantt-milestone' : isDone ? 'gantt-done' : task.IsOverdue ? 'gantt-late' : task.State === 'blocked' ? 'gantt-blocked' : '';
  const notes = [task.IsOverdue ? shared('Overdue') : '', isCritical ? text('Critical') : slack === undefined ? '' : text('Slack', number(slack)), baseline ? text('BaselineWas', spanText(baseline)) : ''].filter(Boolean);
  return (
    <tr className="gantt-row" style={{ '--lz-row': at }} data-id={row.id} data-task={task.TaskId} aria-level={row.level} aria-rowindex={at + 1} aria-expanded={task.HasSubtasks ? !row.isClosed : undefined} tabIndex={stop} aria-keyshortcuts={task.MayEdit ? 'Alt+ArrowLeft Alt+ArrowRight' : undefined}>
      <td className="gantt-name" style={{ '--lz-value': row.level - 1 }}>
        {task.HasSubtasks ? <button type="button" className="task-fold" tabIndex={-1} aria-expanded={!row.isClosed} aria-label={task.Title} onClick={() => onToggle(row.id)}><Icon name="down" /></button> : <span className="task-fold" />}
        <a className="gantt-title" tabIndex={stop} href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a>
        {isCritical && !isList ? <span className="gantt-critical"><Icon name="alert" /></span> : null}
      </td>
      <td className={isList ? 'gantt-dates' : 'lz-sr'}>{spanText(span)}{notes.length ? ` · ${notes.join(' · ')}` : ''}</td>
      <td className={isList ? 'gantt-state' : 'lz-sr'}><Badge tone={task.StatusTone}>{task.StatusName}</Badge> <span className="lz-num">{text('Percent', number(task.Progress))}</span>{task.AssigneeName ? <> <bdi>{task.AssigneeName}</bdi></> : null}</td>
      <td className="gantt-menu"><RowActions record={task.Title} items={menuOf(task)} /></td>
      {isList ? null : <td className="gantt-track" aria-hidden="true">
        {baseline ? <div className="gantt-baseline" style={place(baseline)} /> : null}
        {span ? (
          <div className={`gantt-bar ${kind}${isCritical ? ' gantt-is-critical' : ''}${isMoved ? ' gantt-moved' : ''}`} data-bar={task.TaskId} data-free={task.MayEdit || undefined} style={place(span)} title={[task.Title, spanText(span), ...notes].join('\n')}>
            <span className="gantt-progress" style={{ '--lz-value': `${task.Progress}%` }} />
            {task.MayEdit && task.Kind !== 'milestone' ? <><span className="gantt-edge" data-edge="start" /><span className="gantt-edge" data-edge="end" /></> : null}
          </div>
        ) : null}
      </td>}
    </tr>
  );
});

/** The plan of a project over time, and the list of its tasks beside it. Only what is in sight is drawn, so its size does not matter. */
export function Gantt({ rows, links, scale, first, last, today, daysOff, slack, hasBaseline, isList, onToggle, onMove, held, onEnd, menuOf, goToday }: GanttProps) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ from: 0, to: 30, start: 0, end: 2000, width: 0 });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [active, setActive] = useState<string>();
  const wantsFocus = useRef(false);
  const stop = useRef<() => void>(undefined);
  const height = isList ? LIST_ROW : ROW;
  const range = useMemo(() => rangeOf(first?.slice(0, 10), last?.slice(0, 10), today, scale, Math.max(view.width, 800)), [first, last, today, scale, view.width]);
  const width = DAY_WIDTH[scale];
  const total = (daysBetween(range.first, range.last) + 1) * width;

  const look = useCallback(() => {
    const element = box.current;
    if (!element) return;
    const aside = Math.abs(element.scrollLeft);
    const step = MORE_WIDTH / 2;
    const next = {
      from: Math.max(0, Math.floor(element.scrollTop / height / 4) * 4 - MORE_ROWS), to: Math.ceil((element.scrollTop + element.clientHeight) / height / 4) * 4 + MORE_ROWS,
      start: Math.max(0, Math.floor(aside / step) * step - MORE_WIDTH), end: Math.ceil((aside + element.clientWidth) / step) * step + MORE_WIDTH, width: element.clientWidth,
    };
    setView(now => (now.from === next.from && now.to === next.to && now.start === next.start && now.end === next.end && now.width === next.width ? now : next));
  }, [height]);
  useLayoutEffect(() => {
    look();
    const watch = new ResizeObserver(look);
    if (box.current) watch.observe(box.current);
    return () => { watch.disconnect(); stop.current?.(); };
  }, [look]);
  /* Opens with today in sight, a little after the names. */
  const todayAt = daysBetween(range.first, today) * width;
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || isList) return;
    const at = Math.max(0, todayAt - element.clientWidth / 4);
    element.scrollLeft = isRtl(element) ? -at : at;
    look();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new number means that somebody asked for today
  }, [todayAt, isList, goToday, look]);
  const isEnd = rows.length > 0 && view.to >= rows.length;
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- also when new lines came and the end is still in sight
  useEffect(() => { if (isEnd) onEnd(); }, [isEnd, rows.length, onEnd]);

  const at = useMemo(() => new Map(rows.map((row, index) => [row.id, index])), [rows]);
  const current = active !== undefined && at.has(active) ? active : rows[0]?.id;
  useLayoutEffect(() => {
    if (!wantsFocus.current) return;
    const row = box.current?.querySelector<HTMLElement>(`[data-id="${current}"]`);
    if (!row) return;
    wantsFocus.current = false;
    row.focus({ preventScroll: true });
  });
  const reach = (index: number) => {
    const row = rows[Math.max(0, Math.min(rows.length - 1, index))];
    const element = box.current;
    if (!row || !element) return;
    const top = at.get(row.id)! * height;
    const head = element.querySelector<HTMLElement>('.gantt-head')?.offsetHeight ?? 0;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + height > element.scrollTop + element.clientHeight - head) element.scrollTop = top + height + head - element.clientHeight;
    look();
    wantsFocus.current = true;
    setActive(row.id);
  };

  const spanNow = (task: Line): Span | null => (draft?.task.TaskId === task.TaskId ? draft.span : held?.id === task.TaskId ? held.span : spanOf(task.StartDate, task.DueDate));
  const finish = (wish: Draft | null) => {
    setDraft(null);
    const old = wish && spanOf(wish.task.StartDate, wish.task.DueDate);
    if (wish && (wish.span.first !== old?.first || wish.span.last !== old?.last)) onMove(wish.task, wish.span);
  };
  const taskOf = (id: string | undefined) => { const row = rows[at.get(id ?? '') ?? -1]; return row?.kind === 'task' ? row.task : undefined; };

  const onPointerDown = (down: PointerEvent<HTMLDivElement>) => {
    if (draft) finish(null);
    /* A finger scrolls. On a touch screen the dates change with the menu of the line. */
    if (down.button !== 0 || down.pointerType === 'touch' || !(down.target instanceof Element)) return;
    const bar = down.target.closest<HTMLElement>('[data-bar][data-free]');
    const task = bar && taskOf(bar.dataset['bar']);
    const from = task && spanOf(task.StartDate, task.DueDate);
    const element = box.current;
    if (!task || !from || !element) return;
    down.preventDefault();
    const part = (down.target.closest<HTMLElement>('[data-edge]')?.dataset['edge'] ?? 'all') as Part;
    const sign = isRtl(element) ? -1 : 1;
    const x = down.clientX;
    const scrolled = element.scrollLeft;
    let wish: Draft | null = null;
    const move = (event: globalThis.PointerEvent) => {
      if (!wish && Math.abs(event.clientX - x) < SLACK) return;
      const { left, right } = element.getBoundingClientRect();
      if (event.clientX > right - EDGE) element.scrollLeft += EDGE / 4;
      else if (event.clientX < left + EDGE) element.scrollLeft -= EDGE / 4;
      const days = Math.round((sign * (event.clientX - x + element.scrollLeft - scrolled)) / width);
      const span = shifted(from, days, part);
      if (wish && wish.span.first === span.first && wish.span.last === span.last) return;
      wish = { task, span, isKeys: false };
      setDraft(wish);
    };
    const end = (isKept: boolean) => { stop.current?.(); if (wish) finish(isKept ? wish : null); };
    const up = () => end(true);
    const cancel = () => end(false);
    const key = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); end(false); } };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key, true);
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key, true);
    };
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const line = target.closest<HTMLElement>('[data-id]');
    if (!line || target.closest('.gantt-menu')) return;
    const index = at.get(line.dataset['id']!) ?? 0;
    const row = rows[index]!;
    const sideways = arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr');
    if (draft?.isKeys && (event.key === 'Enter' || event.key === 'Escape')) {
      event.preventDefault();
      finish(event.key === 'Enter' ? draft : null);
      return;
    }
    if (event.altKey) {
      const span = row.kind === 'task' && row.task.MayEdit ? spanNow(row.task) : null;
      if (!sideways || !span || row.kind !== 'task') return;
      event.preventDefault();
      setDraft({ task: row.task, isKeys: true, span: shifted(span, sideways, !event.shiftKey || row.task.Kind === 'milestone' ? 'all' : 'end') });
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    const page = Math.max(1, Math.floor((box.current?.clientHeight ?? 400) / height) - 2);
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: rows.length - 1, PageUp: index - page, PageDown: index + page }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      reach(to);
    } else if (sideways && (row.kind === 'group' || (row.kind === 'task' && row.task.HasSubtasks))) {
      event.preventDefault();
      if (row.isClosed === (sideways === 1)) onToggle(row.id);
    } else if (event.key === 'Enter' && target === line) line.querySelector('a')?.click();
  };
  /* Whoever goes on to another line has not said yes. */
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const id = event.target.closest<HTMLElement>('[data-id]')?.dataset['id'];
    if (id === undefined) return;
    setActive(id);
    if (draft?.isKeys && String(draft.task.TaskId) !== id) finish(null);
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => { if (draft?.isKeys && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) finish(null); };

  const inSight = rows.slice(view.from, view.to);
  const currentAt = current === undefined ? -1 : at.get(current)!;
  /* The line with the focus stays on the page wherever it is scrolled to, or the keys would lose their place. */
  const drawn = [...inSight.map((row, index) => ({ row, index: view.from + index })), ...(currentAt >= 0 && (currentAt < view.from || currentAt >= view.to) ? [{ row: rows[currentAt]!, index: currentAt }] : [])];
  const seen = useMemo<Span>(() => ({ first: addDays(range.first, Math.floor(view.start / width)), last: [addDays(range.first, Math.ceil(view.end / width)), range.last].toSorted()[0]! }), [range, view.start, view.end, width]);
  const tiers = useMemo(() => TIERS[scale].map(step => ({ step, columns: columnsOf(seen, step, daysOff.FirstDay).filter(one => one.day >= range.first) })), [scale, seen, range.first, daysOff.FirstDay]);
  const off = useMemo(() => (scale === 'days' || scale === 'weeks' ? runsOff(seen, day => dayOffOf(daysOff)(day) !== null) : []), [scale, seen, daysOff]);
  const column = ({ day, days }: Column) => ({ '--lz-min': `${daysBetween(range.first, day) * width}px`, '--lz-width': `${days * width}px` });

  const lines = isList ? [] : links.flatMap(link => {
    const [a, b] = [at.get(String(link.BeforeId)), at.get(String(link.TaskId))];
    if (a === undefined || b === undefined || Math.max(a, b) < view.from || Math.min(a, b) > view.to) return [];
    const [before, after] = [a, b].map(index => { const row = rows[index]!; const span = row.kind === 'task' ? spanNow(row.task) : null; return span && { ...placeOf(span, range, scale), y: index * height + height / 2 }; });
    if (!before || !after) return [];
    const isStrong = slack !== null && (slack.get(link.BeforeId) ?? 1) <= 0 && (slack.get(link.TaskId) ?? 1) <= 0;
    return [{ id: link.DependencyId, path: pathOf(link.Kind, before, after, height / 2), isStrong }];
  });

  return (
    <>
      <p id="gantt-keys" className="lz-sr">{text('Keys')}</p>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the keys and the pointer belong to the lines inside */}
      <div ref={box} className={`gantt${isList ? ' gantt-list' : ''}${draft && !draft.isKeys ? ' gantt-dragged' : ''}`} style={{ '--lz-width': `${total}px`, '--lz-height': `${height}px`, '--lz-columns': rows.length }} onScroll={look} onPointerDown={onPointerDown} onKeyDown={onKeyDown} onFocus={onFocus} onBlur={onBlur}>
        {isList ? null : (
          <div className="gantt-head" aria-hidden="true">
            <div className="gantt-corner">{text('Tasks')}</div>
            {tiers.map(({ step, columns }) => <div key={step} className="gantt-tier">{columns.map(one => <span key={one.day} style={column(one)}><bdi>{TITLES[step](one.day, scale)}</bdi></span>)}</div>)}
          </div>
        )}
        <div className="gantt-body">
          {isList ? null : (
            <div className="gantt-time" aria-hidden="true">
              {off.map(run => <div key={run.first} className="gantt-off" style={column({ day: run.first, days: daysBetween(run.first, run.last) + 1 })} />)}
              <div className="gantt-today" style={column({ day: today, days: 1 })} />
              <LinkLines lines={lines} />
            </div>
          )}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- a table whose lines open and move by the keys */}
          <table role="treegrid" aria-label={text('Title')} aria-describedby="gantt-keys" aria-rowcount={rows.length}><tbody>
            {drawn.map(({ row, index }) => {
              const task = row.kind === 'task' ? row.task : undefined;
              return <GanttLine key={row.id} row={row} at={index} range={range} scale={scale} isList={isList} isActive={row.id === current} span={task ? stable(spanNow(task)) : null} isMoved={task !== undefined && (draft?.task.TaskId === task.TaskId || held?.id === task.TaskId)} slack={task && slack?.get(task.TaskId)} hasBaseline={hasBaseline} onToggle={onToggle} menuOf={menuOf} />;
            })}
          </tbody></table>
        </div>
      </div>
      <output className="lz-sr">{draft?.isKeys ? `${draft.task.Title}: ${formatLongDate(draft.span.first, reader)} – ${formatLongDate(draft.span.last, reader)}` : ''}</output>
    </>
  );
}

/* The same dates are the same object, so that a line is not drawn again for nothing. */
const spans = new Map<string, Span>();
function stable(span: Span | null): Span | null {
  if (!span) return null;
  const key = `${span.first} ${span.last}`;
  const known = spans.get(key);
  if (known) return known;
  spans.set(key, span);
  return span;
}
