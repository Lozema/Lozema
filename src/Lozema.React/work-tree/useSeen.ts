import { useLayoutEffect, useState, type RefObject } from 'react';

/** Fewer rows than this are all drawn. */
const MANY = 500;
const SPARE = 12;

/** The part of many rows that is in view, with some to spare. The rows have one height, and any box around them may scroll. */
export function useSeen(list: RefObject<HTMLElement | null>, count: number): readonly [first: number, end: number, height: number] {
  const [seen, setSeen] = useState<readonly [number, number, number]>([0, 60, 0]);
  const isMany = count > MANY;
  useLayoutEffect(() => {
    if (!isMany) return undefined;
    const look = () => {
      const box = list.current!;
      const height = box.querySelector<HTMLElement>('[role="treeitem"]')?.getBoundingClientRect().height ?? 0;
      if (!height) return;
      let [top, bottom] = [0, innerHeight];
      for (let around: HTMLElement | null = box; around; around = around.parentElement) {
        if (around.scrollHeight <= around.clientHeight || getComputedStyle(around).overflowY === 'visible') continue;
        const edges = around.getBoundingClientRect();
        [top, bottom] = [Math.max(top, edges.top), Math.min(bottom, edges.bottom)];
      }
      const start = box.getBoundingClientRect().top - box.scrollTop;
      const first = Math.max(0, Math.min(count - 1, Math.floor((top - start) / height)) - SPARE);
      const end = Math.max(first + 1, Math.min(count, Math.ceil((bottom - start) / height) + SPARE));
      setSeen(now => (now[0] === first && now[1] === end && now[2] === height ? now : [first, end, height]));
    };
    look();
    addEventListener('scroll', look, { capture: true, passive: true });
    addEventListener('resize', look);
    return () => {
      removeEventListener('scroll', look, { capture: true });
      removeEventListener('resize', look);
    };
  }, [list, count, isMany]);
  return isMany ? seen : [0, count, 0];
}
