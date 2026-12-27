/** @jsxImportSource react */
import { arrowStep, formatNumber, isRtl } from '@lozema/core';
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IconButton, useReader } from '../index';
import { fill, useWords } from './words';

export interface CarouselItem {
  id: string;
  content: ReactNode;
}
export interface CarouselProps {
  /** What the items are: "New arrivals". */
  label: string;
  items: readonly CarouselItem[];
  /** The most items beside each other. How many there are follows the width of the place, not that of the window. */
  most?: 1 | 2 | 3 | 4 | undefined;
}

/** Items of any kind in one row, one to four at a time. It moves only when the person moves it. */
export function Carousel({ label, items, most = 4 }: CarouselProps) {
  const words = useWords();
  const reader = useReader();
  const track = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState({ first: 0, count: 1 });

  /* The style sheet decides how many there are, and this looks. Distances are measured on the screen, so they are right in both directions. */
  const look = () => {
    const box = track.current?.getBoundingClientRect();
    if (!box?.width) return;
    const inView = [...track.current!.children].flatMap((slide, place) => {
      const { left, right } = slide.getBoundingClientRect();
      const middle = (left + right) / 2;
      return middle > box.left && middle < box.right ? [place] : [];
    });
    const [first = 0] = inView;
    setSeen(now => (now.first === first && now.count === inView.length ? now : { first, count: Math.max(1, inView.length) }));
  };
  const onResize = useEffectEvent(look);
  useEffect(() => {
    const watcher = new ResizeObserver(() => onResize());
    watcher.observe(track.current!);
    return () => watcher.disconnect();
  }, []);
  const first = Math.min(seen.first, Math.max(0, items.length - 1));
  const last = Math.min(items.length, first + seen.count) - 1;

  const go = (place: number) => {
    const to = Math.max(0, Math.min(items.length - seen.count, place));
    const [slide, box] = [track.current?.children[to], track.current];
    if (!slide || !box || to === first) return;
    /* At the end of the reading direction, so an item with a frame is not cut. Not scrollBy, which may stop on the way. */
    const edge = isRtl(box) ? 'right' : 'left';
    box.scrollTo({ left: box.scrollLeft + slide.getBoundingClientRect()[edge] - box.getBoundingClientRect()[edge], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    setSeen({ first: to, count: seen.count });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    /* A field, a menu or a slider inside an item keeps its own arrows. */
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || (event.target as Element).matches('input, select, textarea, [contenteditable], [role]')) return;
    const step = event.key.startsWith('Arrow') && event.key !== 'ArrowUp' && event.key !== 'ArrowDown' ? arrowStep(event.key, isRtl(event.currentTarget) ? 'rtl' : 'ltr') : 0;
    if (!step) return;
    event.preventDefault();
    go(first + step);
  };
  const [from, to, all] = [first + 1, last + 1, items.length].map(value => formatNumber(value, reader)) as [string, string, string];
  const isWhole = first === 0 && last >= items.length - 1;
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrow keys do what the buttons inside do
    <section className="lz-slides" aria-label={label} onKeyDown={onKeyDown}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrow keys move it, and Safari gives a row that scrolls no focus by itself */}
      <ul ref={track} className="lz-slides-track" data-most={most} aria-label={label} tabIndex={isWhole ? undefined : 0} onScrollEnd={look}>
        {items.map(({ id, content }, place) => <li key={id} inert={place < first || place > last}>{content}</li>)}
      </ul>
      {isWhole ? null : (
        <div className="lz-slides-bar">
          <IconButton icon="back" label={words.previous} disabled={first === 0} onClick={() => go(first - seen.count)} />
          <output>{from === to ? fill(words.one, from, all) : fill(words.several, from, to, all)}</output>
          <IconButton icon="next" label={words.next} disabled={last >= items.length - 1} onClick={() => go(first + seen.count)} />
        </div>
      )}
    </section>
  );
}
