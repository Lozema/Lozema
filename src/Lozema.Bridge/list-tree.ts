/* A tree that asks for one branch at a time, for the pages with a very large one: `import { loadTree } from '@lozema/bridge/list-tree'`. The page also loads `@lozema/bridge/list-tree.css`. A tree that is read whole has `holdTree` of `@lozema/bridge/list-local`. */
export { loadTree } from './rows/load-tree.ts';
export type { LoadedBranches, LoadedTree, RowMove, TreeAnswer, TreeRequest } from './rows/load-tree.ts';
