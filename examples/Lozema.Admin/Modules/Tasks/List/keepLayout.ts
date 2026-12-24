import { ask } from '../../Shared/page.tsx';

let waiting: ReturnType<typeof setTimeout> | undefined;
/** Keeps how a person arranged the list or the board. While somebody drags the edge of a column, only the last width is worth a request. `null` goes back to the usual look. */
export function keepLayout(View: 'list' | 'board', Content: string | null, onLost: () => void) {
  clearTimeout(waiting);
  waiting = setTimeout(() => { ask('Tasks/View/SaveLayout', { View, Content }, false).catch(onLost); }, 600);
}
