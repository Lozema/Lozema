/** @jsxImportSource react */
import { formatCount, formatDateTime, formatLongDate, formatTime, fromMoment, isRtl } from '@lozema/core';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../content/content';
import { describeRule, DynamicDateRange } from '../dynamic-dates/dynamic-dates';
import { FilterButton } from '../filter-set/filter-set';
import { Button, Callout, EmptyState, Field, FilterBar, Icon, IconButton, MultiSelect, Skeleton, useDateSettings, useReader, useTexts } from '../index';
import { useIsWide } from '../shared/useIsWide';
import { groupEntries, isSearched, type TimelineEntry, type TimelineGrouping, type TimelineKind, type TimelineQuery } from './entries';
import { entryForms, useWords } from './words';

export interface TimelineProps {
  /** What the history belongs to: "History of order 11077". */
  label: string;
  /** In the order to be read: the newest first in a long history, the first step first with `layout="horizontal"`. */
  entries: readonly TimelineEntry[];
  /** `horizontal` puts up to 50 entries beside each other, for the steps of a project or an order. On phones, and with more entries, it is a list from top to bottom. */
  layout?: 'vertical' | 'horizontal' | undefined;
  /** The headings between the entries of a list from top to bottom. */
  groupBy?: TimelineGrouping | undefined;
  /** The kinds of entries, for the filter, the icons and the headings of `groupBy="kind"`. */
  kinds?: readonly TimelineKind[] | undefined;
  /** What is searched for now. The page keeps it, in its address if it should survive a reload. */
  query?: TimelineQuery | undefined;
  /** Shows the bar with search, kinds and period. Ask the server for the first entries of this query. */
  onQuery?: ((query: TimelineQuery) => void) | undefined;
  /** What the search looks at, such as "Text or person". */
  placeholder?: string | undefined;
  /** How many entries the server has for this query, not only the loaded ones. */
  total?: number | undefined;
  /** The answer to a new query is on its way. */
  loading?: boolean | undefined;
  /** Give it while the last answer did not come: a message with a button shows. */
  onRetry?: (() => void) | undefined;
  /** Give it as long as there are more entries. */
  onMore?: (() => void) | undefined;
  /** The next part is on its way. */
  loadingMore?: boolean | undefined;
  /** The level of the headings. */
  level?: 2 | 3 | undefined;
  /** In place of the words for a history without entries. A search without a result has words of its own. */
  empty?: ReactNode;
}

const MOST_BESIDE = 50;
const NO_KINDS: readonly TimelineKind[] = [];
const EVERYTHING: TimelineQuery = { search: '', kinds: [], period: null };

function Moment({ value, zone, timeOnly = false }: { value: string; zone: string; timeOnly?: boolean | undefined }) {
  const reader = useReader();
  const { date, time } = fromMoment(value, zone);
  const local = `${date}T${time}`;
  return <time dateTime={value}><bdi className="lz-num lz-ltr">{timeOnly ? formatTime(local, reader) : formatDateTime(local, reader)}</bdi></time>;
}

interface EntryProps {
  entry: TimelineEntry;
  kind: TimelineKind | undefined;
  zone: string;
  timeOnly?: boolean | undefined;
}
/* Entries that are there already are not drawn again when more come. */
const Entry = memo(function Entry({ entry: { id, time, text, actor, image, icon, detail }, kind, zone, timeOnly }: EntryProps) {
  return (
    <li data-lz-entry={id} tabIndex={-1}>
      {actor ? <Avatar name={actor} image={image} /> : <span className="lz-avatar"><Icon name={icon ?? kind?.icon ?? 'history'} /></span>}
      <div>
        <p>{text}</p>
        <p className="lz-muted"><Moment value={time} zone={zone} timeOnly={timeOnly} /></p>
        {detail}
      </div>
    </li>
  );
});

function Beside({ label, entries, kindOf, zone }: { label: string; entries: readonly TimelineEntry[]; kindOf: (entry: TimelineEntry) => TimelineKind | undefined; zone: string }) {
  const words = useWords();
  const track = useRef<HTMLOListElement>(null);
  const [room, setRoom] = useState({ before: false, after: false });
  const measure = useCallback(() => {
    const box = track.current;
    if (!box) return;
    /* Counted from the start of the line, which is the right side in Arabic. One pixel is lost to rounding when the page is zoomed. */
    const gone = Math.abs(box.scrollLeft);
    const [before, after] = [gone > 1, gone + box.clientWidth < box.scrollWidth - 1];
    setRoom(now => (now.before === before && now.after === after ? now : { before, after }));
  }, []);
  useEffect(() => {
    /* In the next picture: the buttons that come and go change the page while its sizes are being told, which Firefox reports as an error. */
    let next = 0;
    const watcher = new ResizeObserver(() => {
      cancelAnimationFrame(next);
      next = requestAnimationFrame(measure);
    });
    watcher.observe(track.current!);
    return () => {
      cancelAnimationFrame(next);
      watcher.disconnect();
    };
  }, [measure]);
  useEffect(measure, [measure, entries]);
  const go = (step: 1 | -1) => {
    const box = track.current!;
    const width = box.firstElementChild!.getBoundingClientRect().width;
    /* As many whole entries as fit, so none is passed over. */
    const far = Math.max(1, Math.floor(box.clientWidth / width)) * width;
    box.scrollBy({ left: far * step * (isRtl(box) ? -1 : 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return (
    <div className="lz-timeline-beside">
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrow keys scroll it, and Safari gives it no focus by itself */}
      <ol ref={track} aria-label={label} tabIndex={room.before || room.after ? 0 : undefined} onScroll={measure}>
        {entries.map(entry => (
          <li key={entry.id}>
            <span className="lz-avatar"><Icon name={entry.icon ?? kindOf(entry)?.icon ?? 'history'} /></span>
            <p className="lz-muted"><Moment value={entry.time} zone={zone} /></p>
            <p>{entry.text}</p>
            {entry.detail}
          </li>
        ))}
      </ol>
      {room.before || room.after ? (
        <div>
          <IconButton icon="back" label={words.earlier} aria-disabled={!room.before || undefined} onClick={() => { if (room.before) go(-1); }} />
          <IconButton icon="next" label={words.later} aria-disabled={!room.after || undefined} onClick={() => { if (room.after) go(1); }} />
        </div>
      ) : null}
    </div>
  );
}

/** While a number or a date is missing the period keeps its old value outside, and the field what was typed. */
function PeriodField({ value, onChange }: { value: TimelineQuery['period']; onChange: (value: TimelineQuery['period']) => void }) {
  const words = useWords();
  const [isOpen, setOpen] = useState(false);
  return (
    <Field group label={words.period}>
      <DynamicDateRange value={isOpen ? null : value} onChange={(period, isComplete) => { setOpen(!isComplete); if (isComplete) onChange(period); }} />
    </Field>
  );
}

/** What happened, in order. It can be searched and filtered on the server, and stays quick with a very long history. */
export function Timeline({ label, entries, layout = 'vertical', groupBy = 'day', kinds = NO_KINDS, query = EVERYTHING, onQuery, placeholder, total, loading = false, onRetry, onMore, loadingMore = false, level = 3, empty }: TimelineProps) {
  const words = useWords();
  const texts = useTexts();
  const reader = useReader();
  const isWide = useIsWide();
  const zone = useDateSettings().timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const box = useRef<HTMLElement>(null);
  /* How many entries there were when more were asked for by the button. */
  const asked = useRef<number | null>(null);
  const groups = useMemo(() => (groupBy === 'none' ? [{ id: '', entries }] : groupEntries(entries, groupBy, kinds, zone)), [entries, groupBy, kinds, zone]);
  const byId = useMemo(() => new Map(kinds.map(kind => [kind.id, kind])), [kinds]);
  const kindOf = (entry: TimelineEntry) => (entry.kind === undefined ? undefined : byId.get(entry.kind));
  const Heading = `h${level}` as const;
  const canAskMore = onMore !== undefined;

  useEffect(() => {
    const before = asked.current;
    if (before === null || loadingMore || entries.length <= before) return;
    asked.current = null;
    /* The button went away with the last part, and the focus must not go with it. */
    const next = entries[before];
    if (!canAskMore && next && (document.activeElement === document.body || !document.activeElement)) box.current?.querySelector<HTMLElement>(`[data-lz-entry="${CSS.escape(next.id)}"]`)?.focus();
  }, [entries, loadingMore, canAskMore]);

  const title = (id: string) => (groupBy === 'day' ? formatLongDate(id, reader) : groupBy === 'month' ? new Intl.DateTimeFormat(reader.language === 'ar' ? `ar-u-ca-gregory-nu-${reader.digits ?? 'latn'}` : 'en-GB', { month: 'long', year: 'numeric' }).format(new Date(`${id}T00:00`)) : byId.get(id)?.text ?? words.other);
  const list = (part: readonly TimelineEntry[]) => <ul className="lz-feed">{part.map(entry => <Entry key={entry.id} entry={entry} kind={kindOf(entry)} zone={zone} timeOnly={groupBy === 'day'} />)}</ul>;
  const clear = () => onQuery?.(EVERYTHING);

  const isBeside = layout === 'horizontal' && isWide && entries.length <= MOST_BESIDE;
  const content = onRetry ? (
    <Callout tone="danger" title={words.failed} announce actions={<Button onClick={onRetry}>{texts.tryAgain}</Button>}>{words.failedText}</Callout>
  ) : loading ? (
    <Skeleton count={4} />
  ) : entries.length === 0 ? (
    isSearched(query) ? <EmptyState kind="noResults" level={level} action={onQuery ? <Button onClick={() => { clear(); box.current?.querySelector('input')?.focus(); }}>{texts.clearFilters}</Button> : undefined} /> : empty ?? <EmptyState kind="noData" level={level} title={words.none} text={words.noneText} />
  ) : isBeside ? (
    <Beside label={label} entries={entries} kindOf={kindOf} zone={zone} />
  ) : groupBy === 'none' ? list(entries) : groups.map(({ id, entries: own }) => (
    <section key={id}>
      <Heading>{title(id)}</Heading>
      {list(own)}
    </section>
  ));
  const count = total === undefined || loading || onRetry ? undefined : formatCount(total, entryForms, reader);

  return (
    <section ref={box} className="lz-timeline" aria-label={label}>
      {onQuery ? (
        <FilterBar
          search={query.search} onSearch={search => onQuery({ ...query, search })} placeholder={placeholder}
          count={Number(kinds.length > 0 && query.kinds.length > 0) + Number(query.period !== null)} onClear={clear} result={count}
        >
          {kinds.length ? (
            <Field label={words.kind}>
              <MultiSelect items={kinds.map(({ id, text }) => ({ value: id, text }))} value={query.kinds} maxShown={1} onChange={chosen => onQuery({ ...query, kinds: chosen })} />
            </Field>
          ) : null}
          <Field group label={words.period}>
            <FilterButton label={words.period} active={query.period ? describeRule(query.period, reader) : null}>
              <PeriodField value={query.period} onChange={period => onQuery({ ...query, period })} />
            </FilterButton>
          </Field>
        </FilterBar>
      ) : null}
      {count && total ? <p className="lz-muted">{count}</p> : null}
      <div className="lz-timeline-list" aria-busy={loading || undefined}>{content}</div>
      {onMore && !loading && !onRetry && entries.length ? <Button busy={loadingMore} onClick={() => { asked.current = entries.length; onMore(); }}>{texts.showMore}</Button> : null}
    </section>
  );
}
