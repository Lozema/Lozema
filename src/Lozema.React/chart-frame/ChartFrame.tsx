/** @jsxImportSource react */
import type { IconDrawing } from '@lozema/core';
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { dialogParts, IconButton, Icon, SegmentedControl } from '../index';
import { FILL, SHRINK } from '../shared/screenIcons';
import { useWords } from './words';

const { Modal } = dialogParts;
const TABLE: IconDrawing = { name: 'table', path: 'M4 5h16v14H4zM4 10h16M10 10v9' };
/* The head, the space around the chart, and its names above and below. */
const AROUND = 190;
const LEAST = 220;

export interface ChartLevel {
  id: string;
  name: string;
}
export interface ChartRoom {
  isFull: boolean;
  /** For the `height` of the chart on the whole screen. In the page it is `undefined`, and the chart keeps its own. */
  height: number | undefined;
}
export interface ChartFrameProps {
  title: string;
  /** Any chart of Lozema. As a function it gets the room it has, so that it can grow with the screen. */
  children: ReactNode | ((room: ChartRoom) => ReactNode);
  /** Where the person is, from the first step in. The page loads what belongs there, and may keep it in the address. */
  path?: readonly ChartLevel[] | undefined;
  /** A step back: the path that is left. Steps in come from the `onSelect` of the chart. */
  onPath?: ((path: readonly ChartLevel[]) => void) | undefined;
  /** What the chart shows without a step in, such as "All regions". */
  start?: string | undefined;
  /** Beside the buttons of the frame, such as a choice of the period. */
  tools?: ReactNode;
  /** The next values are on their way. The ones before stay readable under a moving strip. */
  loading?: boolean | undefined;
  /** The heading of the title, to fit those of the page. */
  level?: 2 | 3 | 4 | undefined;
}

const watchHeight = (listener: () => void) => {
  window.addEventListener('resize', listener);
  return () => window.removeEventListener('resize', listener);
};

/** The place of the chart. Its box moves between the page and the dialog as it is, so what was hidden or read stays so. */
function Place({ box, height }: { box: HTMLElement; height?: number | undefined }) {
  const place = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (height === undefined) place.current?.append(box); }, [box, height]);
  return <div ref={place} style={height === undefined ? undefined : { minBlockSize: height }} />;
}

/** One frame for every chart: the picture or its table, the whole screen, and the way back after going into a value. */
export function ChartFrame({ title, children, path = [], onPath, start, tools, loading = false, level = 3 }: ChartFrameProps) {
  const words = useWords();
  const id = useId();
  const [box] = useState(() => (typeof document === 'undefined' ? null : document.createElement('div')));
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [hasTable, setHasTable] = useState(false);
  /* The height that it had in the page, which stays free while it fills the screen. */
  const [left, setLeft] = useState<number | null>(null);
  const isFull = left !== null;
  const windowHeight = useSyncExternalStore(watchHeight, () => window.innerHeight, () => 0);
  const [said, setSaid] = useState('');
  const inside = useRef<HTMLDivElement>(null);
  const place = path.map(one => one.id).join('\n');
  const before = useRef({ place, depth: path.length });

  /* Every chart brings its table along, closed. Here the switch opens it, also in a chart that comes later or anew. */
  useLayoutEffect(() => {
    if (!box) return undefined;
    const open = () => {
      const tables = box.querySelectorAll<HTMLDetailsElement>('.lz-chart-data');
      setHasTable(tables.length > 0);
      for (const one of tables) one.open = view === 'table';
    };
    open();
    const watcher = new MutationObserver(open);
    watcher.observe(box, { childList: true, subtree: true });
    return () => watcher.disconnect();
  }, [box, view]);

  /* What was pressed may be gone with its level. The focus then goes to the way back, or to the chart. */
  const here = path.at(-1)?.name ?? start ?? title;
  useEffect(() => {
    if (before.current.place === place) return;
    before.current = { place, depth: path.length };
    setSaid(words.at.replace('#', () => here));
    const { activeElement } = document;
    if (!activeElement || activeElement === document.body || activeElement.matches('dialog')) (inside.current?.querySelector<HTMLElement>('.lz-chart-back') ?? inside.current)?.focus();
  }, [place, path.length, here, words.at]);

  const isTable = view === 'table' && hasTable;
  /* Once in the page and once on the whole screen. The button in the page stays, because the focus comes back to it. */
  const barOf = (isInside: boolean) => (
    <div className="lz-chart-tools">
      {tools}
      {hasTable ? (
        <SegmentedControl<'chart' | 'table'>
          label={`${words.show}: ${title}`} value={view} onChange={setView}
          items={[{ value: 'chart', text: words.chart, icon: 'chart', iconOnly: true }, { value: 'table', text: words.table, icon: TABLE, iconOnly: true }]}
        />
      ) : null}
      {isInside ? <IconButton data-first="" icon={SHRINK} label={words.shrink} onClick={() => setLeft(null)} /> : <IconButton icon={FILL} label={`${words.fill}: ${title}`} onClick={() => setLeft(box?.offsetHeight ?? 0)} />}
    </div>
  );
  const Heading = `h${level}` as const;
  const above = [{ id: '', name: start ?? title }, ...path.slice(0, -1)];
  const content = (
    <div ref={inside} className="lz-chart-inside" tabIndex={-1} data-view={isTable ? 'table' : 'chart'} aria-busy={loading || undefined}>
      {path.length ? (
        <nav className="lz-crumbs lz-chart-levels" aria-label={words.levels}>
          <IconButton icon="back" size="sm" className="lz-chart-back" label={words.back.replace('#', () => above.at(-1)!.name)} onClick={() => onPath?.(path.slice(0, -1))} />
          <ol>
            {above.map((one, depth) => <li key={one.id}><button type="button" onClick={() => onPath?.(path.slice(0, depth))}><bdi>{one.name}</bdi></button><Icon name="next" /></li>)}
            <li><span aria-current="location"><bdi>{here}</bdi></span></li>
          </ol>
        </nav>
      ) : null}
      <div className="lz-chart-shown">{typeof children === 'function' ? children({ isFull, height: isFull ? Math.max(LEAST, windowHeight - AROUND) : undefined }) : children}</div>
      <output className="lz-sr">{loading ? words.loading : said}</output>
    </div>
  );
  return (
    <section className="lz-chart-frame" aria-labelledby={id}>
      <div className="lz-chart-head"><Heading id={id}>{title}</Heading>{barOf(false)}</div>
      {box ? <Place box={box} height={left ?? undefined} /> : content}
      {box ? createPortal(content, box) : null}
      {isFull && box ? (
        <Modal className="lz-chart-full" titleId={`${id}-full`} onAsk={() => setLeft(null)}>
          <div className="lz-dialog-box">
            <header className="lz-dialog-head"><h2 id={`${id}-full`}>{title}</h2>{barOf(true)}</header>
            <div className="lz-dialog-body"><Place box={box} /></div>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
