import type { Grid } from './grid.ts';

/**
 * Each time that the grid measures itself, such as when the window changes, it draws its last row anew. That closed a menu or an open cell
 * there, and took the focus. This leaves the row alone as long as the number of rows is the same.
 */
export function keepLastRow(grid: Grid): () => void {
  const { removeRowFromCache, updateRowCount } = grid;
  /* Private in the framework, so without it everything stays as it is. */
  if (!removeRowFromCache) return () => {};
  let known = -1;
  let kept = -1;
  grid.removeRowFromCache = row => {
    if (row !== kept) removeRowFromCache.call(grid, row);
  };
  grid.updateRowCount = () => {
    const count = grid.getDataLength();
    kept = count === known ? count - 1 : -1;
    known = count;
    try { updateRowCount.call(grid); } finally { kept = -1; }
  };
  return () => {
    grid.removeRowFromCache = removeRowFromCache;
    grid.updateRowCount = updateRowCount;
  };
}
