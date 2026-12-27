/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { useMemo, useRef, type MouseEvent, type ReactNode } from 'react';
import { announce, Button, chartChoosing, Icon, useReader, type ChartChoosing } from '../index';
import { useWords } from './words';

export interface ChartChoiceProps {
  /** What is chosen: "Months". It names the list of what is chosen. */
  label: string;
  /** One or more charts. Each one inside can be chosen from, and all show the same choice. */
  children: ReactNode;
  /** The categories, or the ids of the parts or rows, that are chosen. The page keeps them. They stay when new values come, also while the chart has no such value. */
  chosen: readonly string[];
  onChosen: (chosen: readonly string[]) => void;
  /** One at most. A press on another value then takes its place. */
  single?: boolean | undefined;
  /** `false` leaves out the names below the charts, where the page itself says what is chosen, such as in the filters of a list. */
  list?: boolean | undefined;
  /** The name of an id in the list of what is chosen, when the chart shows a name and not the id. */
  nameOf?: ((id: string) => string) | undefined;
}

const DAY = /^\d{4}-\d\d-\d\d$/;
/* The frame stands inside the room of the value, with the tick at its top. */
const INSET = 1;
const TICK = 16;

/** Lets people choose values in the charts inside it, by press, touch or key, and says below them what is chosen. */
export function ChartChoice({ label, children, chosen, onChosen, single = false, nameOf, list = true }: ChartChoiceProps) {
  const reader = useReader();
  const words = useWords();
  const box = useRef<HTMLDivElement>(null);
  const said = nameOf ?? ((id: string) => (DAY.test(id) ? formatDate(id, reader) : id));

  const choosing = useMemo<ChartChoosing>(() => {
    const has = (id: string) => chosen.includes(id);
    const press = (id: string) => onChosen(has(id) ? chosen.filter(one => one !== id) : single ? [id] : [...chosen, id]);
    return {
      press,
      said: id => (has(id) ? words.is : ''),
      look: id => (chosen.length && !has(id) ? 'lz-chart-aside' : undefined),
      /* oxlint-disable-next-line react/no-unstable-nested-components -- a function that returns a part of the chart, not a component */
      name: (id, name) => (
        <button type="button" className="lz-chart-pick" aria-pressed={has(id)} onClick={event => { event.stopPropagation(); press(id); }}>
          <Icon name="check" size={16} />
          <bdi>{name}</bdi>
        </button>
      ),
      over: (ids, x, from, to, top, bottom) => ids.map((id, at) => {
        /* Half the way to the next value on each side, and never over the names beside the drawing. */
        const half = (ids.length > 1 ? Math.abs(x(1) - x(0)) : Math.abs(to - from)) / 2;
        const start = Math.max(Math.min(from, to), x(at) - half);
        const end = Math.min(Math.max(from, to), x(at) + half);
        /* It takes the press itself. A finger that only reads along the chart ends without a click. The focus stays where the chart put it. */
        const room = (inset: number) => ({ x: start + inset, y: top, width: Math.max(0, end - start - 2 * inset), height: bottom - top, onClick: () => press(id), onMouseDown: (event: MouseEvent) => event.preventDefault() });
        return has(id)
          ? <g key={id} className="lz-chart-chosen"><rect {...room(INSET)} rx="4" /><path d={`M${(start + end) / 2 - TICK / 4} ${top + TICK / 2}l3 3l6 -6`} /></g>
          : <rect key={id} {...room(0)} className={chosen.length ? 'lz-chart-room lz-chart-veil' : 'lz-chart-room'} />;
      }),
    };
  }, [chosen, onChosen, single, words]);

  /* The pressed button goes away with its value, so the focus moves to the next one, or back to the first chart. */
  const release = (next: readonly string[], at: number, text: string) => {
    const buttons = box.current?.querySelectorAll<HTMLElement>('.lz-chart-choice-list li button');
    const near = next.length ? (buttons?.[at + 1] ?? buttons?.[at - 1]) : box.current?.querySelector<HTMLElement>('.lz-chart-plot > input, .lz-chart-pick');
    near?.focus({ preventScroll: true });
    onChosen(next);
    announce(text);
  };
  return (
    <div ref={box} className="lz-chart-choice">
      <chartChoosing.Provider value={choosing}>{children}</chartChoosing.Provider>
      {list ? <div className="lz-chart-choice-list">
        <span>{chosen.length ? `${label}${words.chosen}` : words.none}</span>
        {chosen.length ? (
          <>
            <ul aria-label={`${label}${words.chosen}`}>
              {chosen.map((id, at) => (
                <li key={id}>
                  <Button size="sm" iconEnd="x" aria-label={words.drop.replace('#', () => said(id))} onClick={() => release(chosen.filter(one => one !== id), at, words.dropped.replace('#', () => said(id)))}><bdi>{said(id)}</bdi></Button>
                </li>
              ))}
            </ul>
            {chosen.length > 1 ? <Button size="sm" variant="quiet" onClick={() => release([], 0, words.cleared)}>{words.clear}</Button> : null}
          </>
        ) : null}
      </div> : null}
    </div>
  );
}
