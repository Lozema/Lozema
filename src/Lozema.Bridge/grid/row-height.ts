import type { Grid } from './grid.ts';

/* The height that the grid has when the page does not ask for another one. */
const FRAMEWORK_DEFAULT = 30;

function tokenInPixels(container: HTMLElement): number {
  const ruler = container.ownerDocument.createElement('div');
  ruler.className = 'lz-grid-ruler';
  container.append(ruler);
  const height = ruler.getBoundingClientRect().height;
  ruler.remove();
  return Math.round(height);
}

/** Gives the rows the height of the chosen density (data-grid-density), and follows it when it changes. A page that sets its own height keeps it. */
export function followRowHeight(grid: Grid): () => void {
  if ((grid.getOptions().rowHeight ?? FRAMEWORK_DEFAULT) !== FRAMEWORK_DEFAULT) return () => {};
  const container = grid.getContainerNode();
  const apply = () => {
    /* A grid with more than 100 columns has its height in a style sheet of its own. */
    if (!container.classList.contains('sleek-vars')) return;
    const height = tokenInPixels(container);
    if (!height || height === grid.getOptions().rowHeight) return;
    const pixels = (name: string) => Number.parseFloat(container.style.getPropertyValue(name)) || 0;
    const outside = pixels('--sg-row-height') - pixels('--sg-cell-height');
    container.style.setProperty('--sg-row-height', `${height}px`);
    container.style.setProperty('--sg-cell-height', `${height - outside}px`);
    grid.setOptions({ rowHeight: height });
    grid.invalidate();
    grid.resizeCanvas();
  };
  apply();

  const watch = new MutationObserver(apply);
  watch.observe(container.ownerDocument.documentElement, { attributes: true, attributeFilter: ['data-grid-density'] });
  const touch = matchMedia('(pointer: coarse)');
  touch.addEventListener('change', apply);
  return () => {
    watch.disconnect();
    touch.removeEventListener('change', apply);
  };
}
